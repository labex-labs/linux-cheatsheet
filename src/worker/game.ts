import { topics } from '../lib/challenges.ts'
import type { Locale } from '../lib/data.ts'
import { rounds } from '../lib/run.ts'

export type State = {
  day: string; lang: Locale; player: string; id: string; started: number; practice?: string
}

// One global UTC deck. The stride visits all 27 prompts and alternates topics.
export function deck(day: string) {
  const seed = Date.parse(day) / 86400000
  return Array.from({ length: rounds }, (_, i) => (seed + i * 5) % (topics.length * 3))
}

export function questions(state: State, shuffle: string) {
  const ids = state.practice ? practiceDeck(state.practice)! : deck(state.day)
  return ids.map((id, i) => {
    const topic = topics[id % topics.length]
    const index = Math.floor(id / topics.length)
    const order = [...topic.options]
    const seed = shuffle.charCodeAt(i)
    if (seed % 2) order.reverse()
    const options = order.slice(seed % 3).concat(order.slice(0, seed % 3))
    return { pattern: topic.pattern, prompt: topic.prompts[state.lang][index], options, solution: topic.options[index] }
  })
}

export function practiceDeck(query: string) {
  const first = topics.findIndex(t => t.pattern.startsWith(query + ' '))
  const group = first < 0 ? topics.findIndex(t => t.pattern.startsWith('?') && t.options.includes(query)) : first
  if (group < 0) return
  const offset = first < 0 ? topics[group].options.indexOf(query) : 0
  return [0, 1, 2].map(i => group + (i + offset) % 3 * topics.length)
}
