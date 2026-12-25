export function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

interface Entry { name: string; description: string; examples: string }

// Prefer a command over incidental mentions in another command's description.
export function rank(item: Entry, words: string[]) {
  let score = 0
  for (const word of words) {
    if (word === item.name) continue
    if (item.name.startsWith(word)) score += 1
    else if (item.name.includes(word)) score += 2
    else if (word.startsWith('-') ? item.examples.includes(word) : item.examples.toLowerCase().includes(word)) score += 3
    else if (!word.startsWith('-') && item.description.includes(word)) score += 4
    else return Infinity
  }
  return score
}
