import { initChallenge } from './challenge'
import { rank, normalize } from './search'
import { initFooter } from './footer'

initFooter(document)

const root = document.documentElement
const theme = document.querySelector<HTMLButtonElement>('#theme')!
const query = document.querySelector<HTMLInputElement>('#query')!
const clear = document.querySelector<HTMLButtonElement>('#clear')!
const output = document.querySelector('output')!
const initialCount = output.textContent
const empty = document.querySelector<HTMLElement>('#empty')!
const listing = document.querySelector<HTMLElement>('#commands')!
const notice = document.querySelector<HTMLElement>('#notice')!
const menus = document.querySelectorAll<HTMLDetailsElement>('#sites, #languages, #jump')
const course = document.querySelector<HTMLElement>('.course')!
const header = document.querySelector('header')!
const tools = document.querySelector<HTMLElement>('.tools')!

const compact = matchMedia('(max-width: 540px), (min-width: 941px) and (max-width: 1250px)')
function updatePlaceholder() {
  query.placeholder = compact.matches ? query.dataset.short! : query.ariaLabel!
}
compact.addEventListener('change', updatePlaceholder)
updatePlaceholder()

theme.ariaPressed = String(root.classList.contains('dark'))
theme.onclick = () => {
  const dark = root.classList.toggle('dark')
  theme.ariaPressed = String(dark)
  try { localStorage.setItem('labex-theme', dark ? 'dark' : 'light') } catch {}
}

const groups = Array.from(document.querySelectorAll<HTMLElement>('.category'), section => {
  const links = document.querySelectorAll<HTMLAnchorElement>('nav a[href="#' + section.id + '"]')
  const cards = Array.from(section.querySelectorAll('article'), card => ({
    card,
    name: card.querySelector('h3')!.textContent!.toLowerCase(),
    description: normalize([card.dataset.hint, ...Array.from(card.querySelectorAll('p, summary, small'), el => el.textContent)].join(' ')),
    examples: Array.from(card.querySelectorAll('code'), code => code.textContent!).join('\n'),
  }))
  return { section, links, cards, count: section.querySelector('.heading span')! }
})

const commandCount = groups.reduce((sum, group) => sum + group.cards.length, 0)
let ordered = groups
let active: HTMLElement | undefined
function highlight() {
  root.classList.toggle('reading', course.getBoundingClientRect().bottom <= header.offsetHeight)
  const edge = tools.getBoundingClientRect().bottom + 28
  const next = ordered.findLast(group => group.section.getBoundingClientRect().top <= edge) ?? ordered[0]
  if (active === next?.section) return
  active = next?.section
  for (const group of groups) {
    for (const link of group.links) {
      if (group === next) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
  }
  // Keep the current category visible in a short desktop sidebar.
  const rail = document.querySelector<HTMLElement>('.rail')!
  const link = rail.querySelector<HTMLElement>('[aria-current]')
  if (link && rail.clientHeight) {
    if (link.offsetTop < rail.scrollTop) rail.scrollTop = link.offsetTop
    if (link.offsetTop + link.offsetHeight > rail.scrollTop + rail.clientHeight)
      rail.scrollTop = link.offsetTop + link.offsetHeight - rail.clientHeight
    if (next === ordered[0]) rail.scrollTop = 0
  }
}
window.addEventListener('scroll', highlight, { passive: true })
window.addEventListener('resize', highlight)
listing.addEventListener('toggle', highlight, true)

const suggest = initChallenge()

function filter() {
  const wasPinned = tools.getBoundingClientRect().top <= header.offsetHeight + 1
  const text = query.value.trim()
  if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  const words = text ? text.split(/\s+/).map(word => word.startsWith('-') ? word : normalize(word)) : []
  let hits = 0
  let topScore = Infinity
  let topName = ''
  for (const { section, links, cards, count } of groups) {
    let best = Infinity
    let matches = 0
    for (const item of cards) {
      const score = rank(item, words)
      if (score < topScore) {
        topScore = score
        topName = item.name
      }
      item.card.hidden = !Number.isFinite(score)
      item.card.style.order = item.card.hidden || !text ? '' : String(score)
      if (!item.card.hidden) matches++
      best = Math.min(best, score)
    }
    section.hidden = !matches
    section.style.order = text && matches ? String(best) : ''
    count.textContent = String(matches)
    for (const link of links) {
      link.hidden = !matches
      link.querySelector('span')!.textContent = String(matches)
    }
    hits += matches
  }
  ordered = groups.filter(group => !group.section.hidden)
    .sort((a, b) => Number(a.section.style.order) - Number(b.section.style.order))
  clear.hidden = !query.value
  output.textContent = text ? hits + ' / ' + commandCount : initialCount
  empty.hidden = hits > 0
  suggest(text.length >= 2 ? topName : '')
  if (wasPinned) listing.scrollIntoView()
  highlight()
}

function reset() {
  query.value = ''
  filter()
  query.focus({ preventScroll: true })
}
query.oninput = filter
clear.onclick = reset
empty.querySelector('button')!.onclick = reset
if (query.value) filter()
else highlight()

document.addEventListener('keydown', event => {
  if (event.isComposing || (event.target as Element).closest('dialog')) return
  if ((event.key === '/' && event.target !== query && !event.metaKey && !event.ctrlKey)
    || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')) {
    event.preventDefault()
    for (const menu of menus) menu.open = false
    query.focus()
    query.select()
  }
  if (event.key === 'Escape') {
    for (const menu of menus) {
      if (!menu.open) continue
      menu.open = false
      menu.querySelector('summary')!.focus()
      return
    }
    if (event.target === query) {
      event.preventDefault()
      if (query.value) reset()
      else query.blur()
    }
  }
})

document.addEventListener('click', event => {
  const target = event.target as Element
  for (const menu of menus) {
    if (!menu.contains(target) || target.closest('a')) menu.open = false
  }
})

let feedback: number
let lastMessage = notice
document.querySelector('main')!.addEventListener('click', async event => {
  const button = (event.target as Element).closest<HTMLButtonElement>('.snippet button')
  if (!button) return
  const code = button.previousElementSibling!
  const message = button.closest('dialog')?.querySelector<HTMLElement>('[role=status]') ?? notice
  lastMessage.textContent = ''
  lastMessage = message
  try {
    await navigator.clipboard.writeText(code.textContent!)
    document.querySelector('.snippet .copied')?.classList.remove('copied')
    button.classList.add('copied')
    message.textContent = listing.dataset.copied!
  } catch {
    window.getSelection()?.selectAllChildren(code)
    message.textContent = listing.dataset.failed!
  }
  clearTimeout(feedback)
  feedback = window.setTimeout(() => {
    document.querySelector('.snippet .copied')?.classList.remove('copied')
    message.textContent = ''
  }, 1500)
})
