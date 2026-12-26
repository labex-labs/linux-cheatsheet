import { board, type Scores } from './board.ts'
import { questions, practiceDeck, type State } from './game.ts'
import { signer } from './signed.ts'
import { topics } from '../lib/challenges.ts'
import { eligible, qualifies, type Game, type RankedScore, type Result } from '../lib/run.ts'

type Limiter = { limit(options: { key: string }): Promise<{ success: boolean }> }
export type Env = {
  GAME_KV: Scores
  GAME_SECRET: string
  GAME_RATE: Limiter
  SUBMIT_RATE: Limiter
  ASSETS: { fetch(request: Request): Promise<Response> }
}

function json(value: unknown, status = 200) {
  return Response.json(value, { status, headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } })
}

async function body(request: Request) {
  if (Number(request.headers.get('content-length')) > 3072) return
  const reader = request.body?.getReader()
  if (!reader) return
  const bytes = new Uint8Array(3072)
  let offset = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (offset + value.length > bytes.length) {
      await reader.cancel()
      return
    }
    bytes.set(value, offset)
    offset += value.length
  }
  try { return JSON.parse(new TextDecoder().decode(bytes.subarray(0, offset))) } catch { return }
}

export function countryCode(value: unknown) {
  return typeof value === 'string' && /^[A-Z]{2}$/.test(value) && value !== 'XX' ? value : null
}

export function nickname(name: unknown) {
  if (typeof name !== 'string') return
  const value = name.trim().normalize('NFC')
  if (/^[\p{L}\p{N}][\p{L}\p{M}\p{N}_ -]{1,15}$/u.test(value)) return value
}

export async function gameAPI(request: Request, env: Env, cache: Cache, now = Date.now()) {
  const { origin, pathname } = new URL(request.url)
  const action = pathname.slice('/api/game/'.length)
  const fail = (status = 400) => json({ error: status }, status)
  if (request.method !== 'POST' || !['board', 'start', 'finish', 'submit'].includes(action)) return fail(404)
  const source = request.headers.get('origin')
  const localDev = origin === 'http://127.0.0.1:8790' &&
    (source === 'http://127.0.0.1:4321' || source === 'http://localhost:4321')
  if (source !== origin && !localDev) return fail(403)
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return fail(415)
  if (!env.GAME_SECRET || env.GAME_SECRET.length < 32) return fail(503)
  const ip = request.headers.get('CF-Connecting-IP') ?? 'local'
  if (!(await env.GAME_RATE.limit({ key: 'ip:' + ip })).success) return fail(429)
  const input = await body(request)
  if (!input || typeof input !== 'object' || Array.isArray(input)) return fail()
  const signing = await signer(env.GAME_SECRET)
  const cookie = request.headers.get('Cookie')?.match(/(?:^|;\s*)run_player=([^;]+)/)?.[1]
  const identity = await signing.open<string>('player', cookie)
  if (!identity && action !== 'start' && action !== 'board') return fail(401)
  const id = identity ?? crypto.randomUUID()
  const player = (await signing.mac('leaderboard:' + id)).slice(0, 22)
  const leaders = () => board(env.GAME_KV, cache, origin, player)
  if (action === 'board') {
    const practice = typeof input.practice === 'string' && practiceDeck(input.practice) ? input.practice : undefined
    return json({ ...await leaders(), practice })
  }

  // Recreate the same shuffled choices on finish, keeping solutions out of the ticket.
  const deal = async (state: State) => questions(state, await signing.mac('shuffle:' + state.id))
  if (action === 'start') {
    const { lang, practice } = input
    if (typeof lang !== 'string' || !Object.hasOwn(topics[0].prompts, lang)) return fail()
    if (practice !== undefined && (typeof practice !== 'string' || !practiceDeck(practice))) return fail()
    const day = new Date(now).toISOString().slice(0, 10)
    const state: State = { id: crypto.randomUUID(), day, player, lang: lang as State['lang'], started: now, practice }
    const response = json({
      ticket: await signing.seal('start', state),
      questions: (await deal(state)).map(({ pattern, prompt, options }) => ({ pattern, prompt, options })),
    } satisfies Game)
    const secure = request.url.startsWith('https:') ? '; Secure' : ''
    response.headers.set('Set-Cookie', 'run_player=' + await signing.seal('player', id) +
      '; Path=/api/game; HttpOnly; SameSite=Strict; Max-Age=31536000' + secure)
    return response
  }

  const finishing = action === 'finish'
  const state = await signing.open<State & Partial<RankedScore>>(finishing ? 'start' : 'result', input.ticket)
  if (!state || state.player !== player || now < state.started || now - state.started > 15 * 60000) return fail(401)
  if (finishing) {
    const { answers } = input
    const items = await deal(state)
    if (!Array.isArray(answers) || answers.length !== items.length ||
        !answers.every(choice => [0, 1, 2].includes(choice))) return fail()
    const score = items.filter((q, i) => q.options[answers[i]] === q.solution).length
    const ms = now - state.started
    const standings = state.practice ? undefined : await leaders().catch(() => undefined)
    // Bind the flag shown in the preview to the signed result, even if the network changes.
    const country = standings && qualifies({ score, ms }, standings)
      ? countryCode((request as Request & { cf?: { country?: string } }).cf?.country) : null
    return json({
      score, ms, country, solutions: items.map(q => q.solution),
      ticket: await signing.seal('result', { ...state, score, ms, country }),
      board: standings,
    } satisfies Result)
  }

  const { score, ms } = state
  if (state.practice || score === undefined || ms === undefined || !eligible({ score, ms })) return fail()
  const name = nickname(input.name)
  if (!name) return fail()
  if (!(await env.SUBMIT_RATE.limit({ key: player })).success ||
      !(await env.SUBMIT_RATE.limit({ key: 'ip:' + ip })).success) return fail(429)
  return json(await board(env.GAME_KV, cache, origin, player, {
    name, country: state.country ?? null, score, ms,
  }))
}

export default {
  async fetch(request: Request, env: Env) {
    if (!new URL(request.url).pathname.startsWith('/api/game/')) return env.ASSETS.fetch(request)
    try {
      return await gameAPI(request, env, await caches.open('command-run'))
    } catch {
      return json({ error: 503 }, 503)
    }
  },
}
