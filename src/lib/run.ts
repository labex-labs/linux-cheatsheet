export const rounds = 10
export const top = 10
export type Score = { score: number; ms: number }
export type RankedScore = Score & { country: string | null }
export type Entry = RankedScore & { name: string }
export type Board = { rows: Entry[]; rank: number }
export type Game = {
  ticket: string
  questions: { pattern: string; prompt: string; options: string[] }[]
}
export type Result = RankedScore & { ticket: string; solutions: string[]; board?: Board }

export function compare(a: Score, b: Score) {
  return b.score - a.score || a.ms - b.ms
}

export function eligible(run: Score) {
  return run.score > 0 && run.ms >= 2500
}

export function qualifies(run: Score, board: Board) {
  const threshold = board.rows[(board.rank || top) - 1]
  return eligible(run) && (!threshold || compare(run, threshold) < 0)
}

// Preview a personal best without publishing the player's name or score.
export function preview(run: RankedScore, board: Board, name: string): Board {
  if (!qualifies(run, board)) return board
  const rows = board.rows.filter((_, i) => i + 1 !== board.rank)
  const row = { name, country: run.country, score: run.score, ms: run.ms }
  rows.push(row)
  rows.sort(compare)
  return { rows: rows.slice(0, top), rank: rows.indexOf(row) + 1 }
}
