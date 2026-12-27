import type { Verdict } from './types'

export const MAX_SCORE = 100
export const MIN_SCORE = 40
export const HINT_COST = 10
export const MISTAKE_COST = 5

/** How many mistakes a decision counts as. */
export const VERDICT_MISTAKES: Record<Verdict, number> = { strong: 0, workable: 1, weak: 2 }

export function levelScore(hints: number, mistakes: number): number {
  return Math.max(MIN_SCORE, MAX_SCORE - hints * HINT_COST - mistakes * MISTAKE_COST)
}

const RANKS = [
  { name: 'New Hire', from: 0 },
  { name: 'Trainee Analyst', from: 100 },
  { name: 'Junior Analyst', from: 250 },
  { name: 'Analyst', from: 800 },
  { name: 'Senior Analyst', from: 2000 },
  { name: 'Security Lead', from: 4000 },
  { name: 'Head of Security', from: 6000 },
] as const

export function rankFor(points: number): { name: string; next?: { name: string; missing: number } } {
  const index = RANKS.findLastIndex((rank) => points >= rank.from)
  const current = RANKS[Math.max(0, index)] ?? RANKS[0]
  const next = RANKS[index + 1]
  return next
    ? { name: current.name, next: { name: next.name, missing: next.from - points } }
    : { name: current.name }
}
