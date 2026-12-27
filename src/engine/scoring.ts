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

/** Quiz questions are answered once, so there is nothing to replay for points. */
export const QUIZ_POINTS = 10

/** Once per review question, for the first correct answer. */
export const REVIEW_POINTS = 5

/** Every job title in the story comes with a hacking tier, from Bronze to Sovereign. */
export const RANKS = [
  { tier: 'Bronze', name: 'New Hire', from: 0 },
  { tier: 'Silver', name: 'Trainee Analyst', from: 100 },
  { tier: 'Gold', name: 'Junior Analyst', from: 250 },
  { tier: 'Platinum', name: 'Analyst', from: 800 },
  { tier: 'Diamond', name: 'Senior Analyst', from: 2000 },
  { tier: 'Obsidian', name: 'Security Lead', from: 4000 },
  { tier: 'Sovereign', name: 'Head of Security', from: 6000 },
] as const

export type Rank = (typeof RANKS)[number]
export type RankTier = Rank['tier']

export interface Standing {
  rank: Rank
  next?: { rank: Rank; missing: number }
  /** How much of the way to the next rank is done, 0 to 1. */
  progress: number
}

export function standingFor(points: number): Standing {
  const index = Math.max(0, RANKS.findLastIndex((r) => points >= r.from))
  const rank = RANKS[index] ?? RANKS[0]
  const next = RANKS[index + 1]
  if (!next) return { rank, progress: 1 }
  return {
    rank,
    next: { rank: next, missing: next.from - points },
    progress: (points - rank.from) / (next.from - rank.from),
  }
}
