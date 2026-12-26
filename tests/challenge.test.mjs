import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseHTML } from 'linkedom'
import { topics } from '../src/lib/challenges.ts'
import labels from '../src/lib/challenge-ui.json' with { type: 'json' }
import { deck, practiceDeck } from '../src/worker/game.ts'
import { board, scoreKey } from '../src/worker/board.ts'
import { gameAPI, countryCode, nickname } from '../src/worker/index.ts'
import { rounds, preview } from '../src/lib/run.ts'

test('daily decks rotate through all prompts without repeats, and support 14 practice commands', () => {
  const commands = new Set()
  const all = new Set()
  for (let n = 0; n < topics.length * 3; n++) {
    const day = new Date(Date.UTC(2026, 11, 1 + n)).toISOString().slice(0, 10)
    const questions = deck(day)
    assert.deepEqual(questions, deck(day))
    assert.equal(new Set(questions).size, rounds)
    all.add(questions[0])
  }
  assert.equal(all.size, topics.length * 3)
  for (const { options, pattern, prompts } of topics) {
    assert.equal(pattern.split('?').length, 2)
    assert.equal(new Set(options).size, 3)
    for (const lang of Object.keys(labels)) assert.equal(new Set(prompts[lang]).size, 3)
    for (const option of options) commands.add(pattern.replace('?', option).split(' ')[0])
  }
  assert.equal(commands.size, 14)
  for (const command of commands) {
    const ids = practiceDeck(command)
    assert.equal(ids.length, 3)
    const topic = topics[ids[0] % topics.length]
    assert.equal(topic.pattern.replace('?', topic.options[Math.floor(ids[0]/topics.length)]).split(' ')[0], command)
  }
  assert.equal(practiceDeck('ssh'), undefined)
})

test('nine pages keep the game behind a button and omit the answer bank', () => {
  for (const lang in labels) {
    const { document } = parseHTML(readFileSync('dist/' + lang + '.html', 'utf8'))
    const quiz = document.querySelector('#challenge')
    assert.equal(document.querySelector('.hero-actions .download + #challenge'), quiz)
    assert.ok(quiz.hidden)
    assert.equal(quiz.querySelector('dialog').hasAttribute('open'), false)
    assert.equal(quiz.querySelector('.quiz-toggle').getAttribute('aria-controls'), quiz.querySelector('dialog').id)
    assert.ok(quiz.querySelector('.quiz-toggle').textContent.includes(labels[lang].title))
    assert.ok(!quiz.hasAttribute('data-topics'))
    assert.ok(quiz.querySelector('.run-board h2').textContent.includes(labels[lang].board))
    assert.ok(quiz.querySelector('.run-start').textContent.includes(labels[lang].start))
    assert.ok(quiz.querySelector('.run-game').hidden)
    assert.ok(quiz.querySelector('[role=timer]'))
    assert.equal(quiz.querySelector('canvas'), null)
    assert.equal(quiz.querySelector('input[type=checkbox]'), null)
    for (const key of Object.keys(labels.en)) assert.ok(labels[lang][key].trim())
  }
})

const origin = 'https://run.example'
const day = '2026-12-25'
function fixture(country = 'JP') {
  const records = new Map()
  const cached = new Map()
  const counts = { reads: 0, writes: 0 }
  const cache = {
    match: async key => cached.get(key)?.clone(),
    put: async (key, res) => cached.set(key, res),
  }
  const kv = {
    async list({ prefix, limit, cursor = '0' }) {
      counts.reads++
      const start = Number(cursor)
      const names = [...records.keys()].filter(name => name.startsWith(prefix)).sort()
      return { keys: names.slice(start,start+limit).map(name => records.get(name)),
        list_complete: start+limit >= names.length, cursor: String(start+limit) }
    },
    async put(key, value, options) {
      counts.writes++
      assert.equal(options.expirationTtl, undefined)
      assert.equal(options.expiration, undefined)
      records.set(key, options)
    },
    async delete(key) { records.delete(key) },
  }
  const limit = async () => ({ success: true })
  const env = { GAME_KV: kv, GAME_SECRET: crypto.randomUUID(), GAME_RATE: { limit }, SUBMIT_RATE: { limit } }
  let cookie = ''
  let now = Date.parse(day + 'T03:00:00Z')
  async function post(action, payload, extra = {}) {
    now += 3000
    const request = new Request(origin + '/api/game/' + action, {
      method:'POST', headers: { origin, cookie, 'Content-Type':'application/json', ...extra },
      body: JSON.stringify(payload),
    })
    if (country) request.cf = { country }
    const res = await gameAPI(request, env, cache, now)
    if (action === 'start' && res.ok) assert.match(res.headers.get('set-cookie'), /Max-Age=31536000/)
    cookie = res.headers.get('set-cookie')?.split(';')[0] ?? cookie
    return { status: res.status, data: await res.json() }
  }
  async function play(practice, mistakes = 0) {
    const { data } = await post('start', { lang:'en', practice })
    assert.equal(data.questions.length,practice ? 3 : rounds)
    assert.equal(data.board,undefined)
    const answers = data.questions.map(({ prompt, options, solution }, i) => {
      assert.equal(solution, undefined)
      const topic = topics.find(t => t.prompts.en.includes(prompt))
      const choice = options.indexOf(topic.options[topic.prompts.en.indexOf(prompt)])
      assert.ok(choice >= 0)
      return (choice + Number(i < mistakes)) % 3
    })
    const response = await post('finish', { ticket: data.ticket, answers, score: 99999, ms: 1 })
    assert.equal(response.status, 200)
    assert.equal(response.data.solutions.length,answers.length)
    return response.data
  }
  function advance(ms) { now += ms; cached.clear() }
  return { records, counts, cache, kv, env, post, play, clear: () => cached.clear(), advance }
}

test('the lobby loads without starting a run, finishing reuses its cache and publishing requires opt-in', async () => {
  const { post, play, counts } = fixture()
  const practice = await play('grep')
  assert.equal((await post('submit', { ticket: practice.ticket, name: 'test' })).status, 400)
  assert.equal(practice.board, undefined)
  assert.equal(practice.country, null)
  assert.deepEqual(counts, { reads:0, writes:0 })
  assert.deepEqual((await post('board',{ practice: 'grep' })).data,{ rows: [], rank: 0, practice: 'grep' })
  assert.deepEqual((await post('board',{ practice: 'bad' })).data,{ rows: [], rank: 0 })
  const imperfect = await play(undefined, 2)
  assert.equal(imperfect.score, 8)
  assert.equal(imperfect.ms, 3000)
  const result = await play()
  assert.equal(result.score, 10)
  assert.equal(result.country, 'JP')
  assert.equal(preview(result, result.board, 'You').rows[0].country, 'JP')
  assert.equal(result.ms, 3000)
  assert.deepEqual(result.board, { rows: [], rank: 0 })
  assert.deepEqual(counts, { reads:1, writes:0 })
  const payload = { ticket: result.ticket, name: '松树', country: 'FR', score: 12345 }
  const { data } = await post('submit',payload)
  assert.equal(data.rank,1)
  assert.deepEqual(data.rows, [{ name: '松树', country: 'JP', score: result.score, ms: result.ms }])
  await post('submit',payload)
  const replay = await play()
  assert.equal(replay.board.rank, 1)
  assert.deepEqual(replay.board.rows, data.rows)
  assert.deepEqual(counts, { reads:1, writes:1 })
})

test('the all-time board keeps one personal best across daily decks and cache misses', async () => {
  const { post, play, records, advance, counts } = fixture()
  const publish = async mistakes => {
    const { ticket } = await play(undefined, mistakes)
    const res = await post('submit', { ticket, name: 'Mira' })
    assert.equal(res.status, 200)
    return res.data
  }
  const original = await publish(2)
  advance(30 * 86400000)
  assert.deepEqual((await post('board', {})).data, original)
  assert.deepEqual(await publish(3), original)
  assert.equal(counts.writes, 1)
  const better = await publish(1)
  assert.equal(better.rank, 1)
  assert.equal(better.rows[0].score, 9)
  assert.equal(records.size, 1)
  advance(90 * 86400000)
  assert.deepEqual((await post('board', {})).data, better)
})

test('midnight changes the next deck but does not invalidate an active game', async () => {
  const { post, advance } = fixture()
  advance(21 * 3600000 - 4500)
  const { data } = await post('start', { lang: 'en' })
  const answers = data.questions.map(({prompt,options}) => {
    const topic = topics.find(t => t.prompts.en.includes(prompt))
    return options.indexOf(topic.options[topic.prompts.en.indexOf(prompt)])
  })
  const result = await post('finish', { ticket: data.ticket, answers })
  assert.equal(result.data.score, rounds)
  const next = await post('start', { lang: 'en' })
  assert.notEqual(next.data.questions[0].prompt, data.questions[0].prompt)
  advance(15 * 60000)
  assert.equal((await post('finish', { ticket: next.data.ticket, answers })).status, 401)
})

test('missing location metadata leaves the flag blank and scores can still be posted', async () => {
  const { play, post } = fixture(null)
  const result = await play()
  assert.equal(result.country, null)
  assert.equal(preview(result, result.board, 'You').rows[0].country, null)
  const { data } = await post('submit', { ticket: result.ticket, name: 'Nova', country: 'FR' })
  assert.equal(data.rows[0].country, null)
})

test('country comes only from request metadata, invalid tokens and nicknames cannot publish', async () => {
  const { play, post, counts, env } = fixture()
  assert.equal(countryCode('XX'),null)
  assert.equal(countryCode('T1'),null)
  assert.equal(nickname('a'.repeat(17)),undefined)
  assert.equal((await post('start',{lang:'zh'}, { origin: 'https://other.example' })).status,403)
  const { data } = await post('start',{lang:'en'})
  assert.equal((await post('submit',{ticket:data.ticket,name:'abcd'})).status,401)
  assert.equal((await post('finish',{ticket:data.ticket+'x', answers:[]})).status,401)
  for (const answers of [[], [0], Array(10).fill(3), Array(10).fill('1'), Array(11).fill(0)]) {
    assert.equal((await post('finish',{ticket:data.ticket,answers})).status,400)
  }
  const { ticket } = await play()
  assert.equal((await post('finish',{ticket,answers:Array(10).fill(0)})).status,401)
  assert.equal((await post('submit',{ticket,name:'<b>xx</b>'})).status,400)
  assert.equal(counts.writes,0)
  const payload = { ticket, name:'player 2', country:'FR' }
  assert.equal((await post('submit', payload)).data.rows[0].country,'JP')
  env.SUBMIT_RATE.limit = async () => ({ success:false })
  assert.equal((await post('submit', payload)).status,429)
})

test('cached top ten rejects ties and lower scores, removes obsolete scores and never leaks player IDs', async () => {
  const {kv,cache,counts,clear,records} = fixture()
  const row = (player,score,ms=5000) => ({player,name:'Name '+player,score,ms,country:null})
  const update = candidate => board(kv,cache,origin,candidate?.player ?? 'reader', candidate)
  for(let i=0;i<10;i++) await update(row(String(i),1+i))
  for(let i=0;i<50;i++) await update()
  await update(row('extra',1,6000))
  await update(row('0',1))
  await update(row('9',6))
  assert.deepEqual(counts,{reads:1,writes:10})
  await update(row('10',1,4000))
  await update(row('9',10,3000))
  clear()
  const {rows: leaders} = await update()
  assert.equal(leaders.length,10)
  assert.equal(leaders[0].score,10)
  assert.equal(leaders.at(-1).name,'Name 10')
  assert.equal(leaders.filter(r=>r.name==='Name 9').length,1)
  assert.ok(leaders.every(r=>!('player' in r)))
  assert.deepEqual(counts,{reads:2,writes:12})
  assert.equal(records.size,10)
})

test('a long streak of high scores from one player only reads enough pages to fill ten ranks', async () => {
  const {kv,cache,records,counts} = fixture()
  for(let i=0;i<300;i++) {
    const row = {player:i<40?'fast':String(i),score:10,ms:5000+i,country:null,name:'Somebody'}
    records.set(scoreKey(row),{metadata:row})
  }
  const {rows} = await board(kv,cache,origin,'reader')
  assert.equal(rows.length,10)
  assert.equal(rows[1].ms,5040)
  assert.equal(counts.reads,2)
})

test('preview ranks by correct answers then time and replaces only a personal best', () => {
  const rows = Array.from({length:10}, (_, i) => ({name:String(i),score:i<4?10:9,ms:5000+i*1000,country:null}))
  const data = { rows, rank:0 }
  const project = (score, ms) => preview({score,ms,country:null}, data, 'You')
  assert.equal(project(9,3000).rank,5)
  assert.equal(project(10,6500).rank,3)
  assert.equal(project(9,13500).rank,10)
  assert.equal(project(9,14000),data)
  assert.equal(project(8,3000),data)
  assert.equal(project(10,200),data)
  assert.equal(data.rows[0].name,'0')
  const known = { rows, rank:6 }
  assert.equal(preview({score:9,ms:11000,country:null},known,'You'),known)
  const faster = preview({score:9,ms:9100,country:null},known,'You')
  assert.equal(faster.rank,6)
  assert.equal(faster.rows.length,10)
  assert.equal(faster.rows[5].name,'You')
  assert.ok(!faster.rows.some(row => row.name === '5'))
})
