import { eligible, preview, rounds, top, type Board, type Game, type Result } from '../lib/run'
import type labels from '../lib/challenge-ui.json'

async function api<T>(path: string, data: object): Promise<T> {
  const response = await fetch('/api/game/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw response.status
  return response.json()
}

function time(ms: number) {
  const minutes = String(Math.floor(ms / 60000)).padStart(2, '0')
  const seconds = String(Math.floor(ms / 1000) % 60).padStart(2, '0')
  return minutes + ':' + seconds + '.' + String(Math.floor(ms % 1000)).padStart(3, '0')
}

function flag(country: string | null) {
  return country ? String.fromCodePoint(...[...country].map(letter => letter.charCodeAt(0) + 127397)) + ' ' : ''
}

export function initChallenge() {
  const root = document.querySelector<HTMLElement>('#challenge')!
  const t: typeof labels.en = JSON.parse(root.dataset.labels!)
  const find = <E extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<E>(selector)!
  const toggle = find<HTMLButtonElement>('.quiz-toggle')
  const dialog = find<HTMLDialogElement>('dialog')
  const game = find('.run-game')
  const clock = find('[role=timer]')
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('.quiz-choices button'))
  const end = find('.run-end')
  const form = find<HTMLFormElement>('form')
  const name = find<HTMLInputElement>('input[autocomplete=nickname]')
  const submit = find<HTMLButtonElement>('form button')
  const message = find('.run-message')
  const place = find('.run-summary strong')
  const board = find('.run-board')
  const expand = find<HTMLButtonElement>('.run-board button')
  const entries = find<HTMLOListElement>('ol')
  const actions = find('.run-actions')
  const play = find<HTMLButtonElement>('.run-start')
  const practice = find<HTMLButtonElement>('.run-practice')
  const review = find<HTMLDetailsElement>('.run-review')
  const error = find('.run-error')
  let suggested = ''
  let generation = 0
  let timer = 0
  let run: Game
  let answers: number[]
  let result: Result

  function showBoard({ rows, rank }: Board) {
    board.hidden = false
    entries.replaceChildren()
    rows.forEach((entry, i) => {
      const item = document.createElement('li')
      if (i + 1 === rank) item.setAttribute('aria-current', 'true')
      for (const value of [String(i + 1), flag(entry.country) + entry.name, entry.score + '/' + rounds, time(entry.ms)]) {
        const cell = document.createElement('span')
        cell.textContent = value
        item.append(cell)
      }
      entries.append(item)
    })
    function display(all: boolean) {
      // Pin the player's row below the top five when the table is collapsed.
      entries.querySelectorAll('li').forEach((item, i) => {
        item.hidden = !all && i >= 5 && i + 1 !== rank
      })
      expand.textContent = all ? t.fewer : t.more
      expand.setAttribute('aria-expanded', String(all))
      expand.onclick = () => display(!all)
    }
    display(false)
    expand.hidden = rows.length <= (rank > 5 ? 6 : 5)
    find('.run-board p').textContent = rows.length ? '' : t.empty
  }

  async function lobby() {
    const id = ++generation
    game.hidden = end.hidden = review.hidden = error.hidden = practice.hidden = expand.hidden = true
    board.hidden = actions.hidden = false
    find('.run-start span').textContent = t.start
    find('.run-start small').hidden = false
    find('.run-board p').textContent = '…'
    entries.replaceChildren()
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    play.focus({ preventScroll: true })
    try {
      const data = await api<Board & { practice?: string }>('board', { practice: suggested })
      if (generation !== id) return
      showBoard(data)
      if (data.practice) {
        practice.hidden = false
        practice.textContent = t.practice + ' · ' + data.practice
      }
    } catch {
      if (id === generation) find('.run-board p').textContent = t.unavailable
    }
  }

  function question() {
    const q = run.questions[answers.length]
    find('.quiz-progress').textContent = (answers.length + 1) + ' / ' + run.questions.length
    find('#quiz-prompt').textContent = q.prompt
    const [prefix, suffix] = q.pattern.split('?')
    const slot = document.createElement('span')
    slot.textContent = '?'
    find('#quiz-command').replaceChildren(prefix, slot, suffix)
    buttons.forEach((button, i) => {
      button.disabled = false
      button.querySelector('span')!.textContent = q.options[i]
    })
  }

  function showError(reason: unknown) {
    clearInterval(timer)
    game.hidden = true
    error.hidden = false
    find('.run-error span').textContent = reason === 401 ? t.expired : t.unavailable
  }

  async function start(command?: string) {
    const id = ++generation
    board.hidden = end.hidden = actions.hidden = review.hidden = true
    game.hidden = false
    dialog.scrollTop = 0
    answers = []
    buttons.forEach(button => button.disabled = true)
    find('.quiz-progress').textContent = find('#quiz-prompt').textContent = ''
    find('#quiz-command').textContent = '…'
    buttons.forEach(button => button.querySelector('span')!.textContent = '')
    const started = performance.now()
    const tick = () => { clock.textContent = time(performance.now() - started).slice(0, -2) }
    tick()
    timer = window.setInterval(tick, 100)
    try {
      const data = await api<Game>('start', { lang: document.documentElement.lang, practice: command })
      if (generation !== id) return
      run = data
      question()
      buttons[0].focus({ preventScroll: true })
    } catch (e) { if (id === generation) showError(e) }
  }

  async function choose(choice: number) {
    if (game.hidden || buttons[0].disabled) return
    answers.push(choice)
    if (answers.length < run.questions.length) return question()
    clearInterval(timer)
    buttons.forEach(button => button.disabled = true)
    const id = generation
    try {
      const data = await api<Result>('finish', { ticket: run.ticket, answers })
      if (id !== generation) return
      result = data
      finish()
    } catch (e) { if (id === generation) showError(e) }
  }

  function standings(data: Board, posted = false) {
    const view = posted ? data : preview(result, data, t.you)
    const own = view.rows[view.rank - 1]
    form.hidden = view === data
    showBoard(view)
    if (own) {
      const best = own.score !== result.score || own.ms !== result.ms
      const label = form.hidden ? t.rank : t.projected
      place.textContent = (best ? t.best + ' · ' : '') + label.replace('{n}', String(view.rank))
    } else {
      const cutoff = data.rows[top - 1]
      place.textContent = cutoff && eligible(result) ? t.outside : t.unranked
      if (cutoff && eligible(result)) {
        const gap = cutoff.score - result.score
        const delta = gap ? t.points.replace('{n}', String(gap)) :
          t.seconds.replace('{n}', ((result.ms - cutoff.ms) / 1000).toFixed(3))
        if (gap || result.ms !== cutoff.ms) message.textContent = t.gap + ' · ' + delta
      }
    }
  }

  function finish() {
    game.hidden = true
    end.hidden = actions.hidden = false
    form.hidden = practice.hidden = true
    submit.disabled = false
    message.textContent = ''
    const daily = run.questions.length === rounds
    const total = result.score + '/' + run.questions.length + ' · ' + time(result.ms)
    find('.run-summary span').textContent = total
    find('.run-start span').textContent = daily ? t.again : t.start
    find('.run-start small').hidden = daily
    place.textContent = daily ? t.board : t.practice
    if (result.board) standings(result.board)
    else if (daily) message.textContent = t.unavailable

    const examples = find('.run-review .examples')
    examples.replaceChildren()
    review.open = false
    run.questions.forEach((q, i) => {
      const solution = result.solutions[i]
      if (q.options[answers[i]] === solution) return
      const item = find<HTMLTemplateElement>('template').content.cloneNode(true) as DocumentFragment
      item.querySelector('small')!.textContent = q.prompt
      item.querySelector('code')!.textContent = q.pattern.replace('?', solution)
      examples.append(item)
    })
    review.hidden = !examples.childElementCount
    dialog.scrollTop = 0
    play.focus({ preventScroll: true })
  }

  form.onsubmit = async event => {
    event.preventDefault()
    if (submit.disabled || form.hidden) return
    const id = generation
    submit.disabled = true
    try {
      const data = await api<Board>('submit', { ticket: result.ticket, name: name.value })
      if (generation !== id) return
      message.textContent = ''
      standings(data, true)
      play.focus({ preventScroll: true })
    } catch (e) {
      if (id !== generation) return
      submit.disabled = false
      message.textContent = e === 400 ? t.invalid : e === 401 ? t.expired : t.unavailable
    }
  }
  buttons.forEach((button, i) => button.onclick = () => choose(i))
  dialog.onkeydown = event => {
    if (!event.repeat && !event.isComposing && !event.metaKey && !event.ctrlKey && !event.altKey && /^[123]$/.test(event.key))
      choose(Number(event.key) - 1)
  }
  toggle.onclick = lobby
  play.onclick = () => start()
  practice.onclick = () => start(suggested)
  find('.run-error button').onclick = lobby
  find('.quiz-close').onclick = () => dialog.close()
  dialog.onclick = event => { if (event.target === dialog) dialog.close() }
  dialog.onclose = () => {
    generation++
    clearInterval(timer)
    toggle.focus({ preventScroll: true })
  }
  root.hidden = false
  // Only send a published command name. Never forward free-form searches.
  return (name: string) => { suggested = name }
}
