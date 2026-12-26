import { compare, qualifies, rounds, top, type Board, type Entry } from '../lib/run.ts'

type Row = Entry & { player: string }
type Page = { keys: { metadata?: Row }[]; list_complete: boolean; cursor?: string }
export type Scores = {
  list(options: { prefix: string; limit: number; cursor?: string }): Promise<Page>
  put(key: string, value: string, options: { metadata: Row }): Promise<void>
  delete(key: string): Promise<void>
}

const prefix = 'run:all-time:'

// KV lists by key. Higher scores come first, with faster times breaking ties.
export function scoreKey(row: Row) {
  const rank = String(rounds - row.score).padStart(2, '0')
  return `${prefix}${rank}:${String(row.ms).padStart(7, '0')}:${row.player}`
}

async function leaders(kv: Scores) {
  const rows = new Map<string, Row>()
  let cursor: string | undefined
  do {
    const page = await kv.list({ prefix, limit: 32, cursor })
    for (const { metadata: row } of page.keys) {
      if (row && !rows.has(row.player)) rows.set(row.player, row)
      if (rows.size === top) break
    }
    cursor = page.list_complete ? undefined : page.cursor
  } while (cursor && rows.size < top)
  return [...rows.values()]
}

// Keep player IDs in the private edge cache. Never expose them to clients.
function view(rows: Row[], player: string): Board {
  return {
    rank: rows.findIndex(row => row.player === player) + 1,
    rows: rows.map(({ name, country, score, ms }) => ({ name, country, score, ms })),
  }
}

export async function board(kv: Scores, cache: Cache, origin: string, player: string, score?: Entry) {
  const key = origin + '/__run-cache/all-time'
  const hit = await cache.match(key)
  const rows: Row[] = hit ? await hit.json() : await leaders(kv)
  const publish = score && qualifies(score, view(rows, player))
  if (score && publish) {
    const row = { ...score, player }
    await kv.put(scoreKey(row), '1', { metadata: row })
    const previous = rows.findIndex(entry => entry.player === player)
    const replaced = previous >= 0 ? rows.splice(previous, 1)[0] : undefined
    rows.push(row)
    rows.sort(compare)
    // A superseded best or displaced tenth place can never climb back into the top ten.
    const obsolete = replaced ?? rows.splice(top)[0]
    if (obsolete) await kv.delete(scoreKey(obsolete)).catch(() => {})
  }
  if (!hit || publish) {
    // Preserve the original expiry so frequent local updates don't hide remote scores.
    const expires = Number(hit?.headers.get('X-Expires')) || Date.now() + 300000
    const ttl = Math.max(1, Math.ceil((expires - Date.now()) / 1000))
    await cache.put(key, Response.json(rows, { headers: {
      'Cache-Control': 'public, max-age=' + ttl, 'X-Expires': String(expires),
    } })).catch(() => {})
  }
  return view(rows, player)
}
