import { levelScore, MAX_SCORE, MIN_SCORE } from './scoring'
import type { Level } from './types'

/** An unfinished attempt at a level. */
export interface Run {
  step: number
  solved: string[]
  /** Hints revealed per step id. */
  hints: Record<string, number>
  mistakes: number
}

export interface Progress {
  version: 1
  /** Best score per finished level. */
  best: Record<string, number>
  terms: string[]
  runs: Record<string, Run>
}

export const emptyProgress = (): Progress => ({ version: 1, best: {}, terms: [], runs: {} })
export const newRun = (): Run => ({ step: 0, solved: [], hints: {}, mistakes: 0 })

export const hintsUsed = (run: Run): number => Object.values(run.hints).reduce((sum, n) => sum + n, 0)
export const runScore = (run: Run): number => levelScore(hintsUsed(run), run.mistakes)
export const totalPoints = (p: Progress): number => Object.values(p.best).reduce((sum, n) => sum + n, 0)

export const isUnlocked = (level: Level, p: Progress): boolean =>
  level.requires.every((id) => p.best[id] !== undefined)

export function updateRun(p: Progress, levelId: string, change: (run: Run) => Run): Progress {
  return { ...p, runs: { ...p.runs, [levelId]: change(p.runs[levelId] ?? newRun()) } }
}

export function unlockTerms(p: Progress, terms: string[]): Progress {
  const fresh = terms.filter((t) => !p.terms.includes(t))
  return fresh.length ? { ...p, terms: [...p.terms, ...fresh] } : p
}

/** Ends the run. Only an improvement changes the stored score, so replays cannot farm points. */
export function finishLevel(p: Progress, levelId: string): Progress {
  const run = p.runs[levelId]
  if (!run) return p
  const { [levelId]: _finished, ...runs } = p.runs
  return { ...p, runs, best: { ...p.best, [levelId]: Math.max(p.best[levelId] ?? 0, runScore(run)) } }
}

// --- Reading saved or imported data ----------------------------------------
// Imported files are untrusted: only known ids are looked up, everything else is dropped.

export const MAX_IMPORT_BYTES = 200_000

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

const own = (o: Record<string, unknown>, key: string): unknown => (Object.hasOwn(o, key) ? o[key] : undefined)

function wholeNumber(v: unknown, min: number, max: number): number | undefined {
  return typeof v === 'number' && Number.isInteger(v) ? Math.min(max, Math.max(min, v)) : undefined
}

function readRun(raw: unknown, level: Level): Run | undefined {
  if (!isObject(raw)) return undefined
  const rawSolved = own(raw, 'solved')
  const rawHints = own(raw, 'hints')
  const solved = level.steps.map((s) => s.id).filter((id) => Array.isArray(rawSolved) && rawSolved.includes(id))
  const hints: Record<string, number> = {}
  for (const step of level.steps) {
    const count = isObject(rawHints) ? wholeNumber(own(rawHints, step.id), 0, step.hints?.length ?? 0) : undefined
    if (count) hints[step.id] = count
  }
  // A run cannot be further along than its first unsolved step.
  const firstOpen = level.steps.findIndex((s) => !solved.includes(s.id))
  const furthest = firstOpen === -1 ? level.steps.length - 1 : firstOpen
  return {
    step: wholeNumber(own(raw, 'step'), 0, furthest) ?? 0,
    solved,
    hints,
    mistakes: wholeNumber(own(raw, 'mistakes'), 0, 1000) ?? 0,
  }
}

/** Returns undefined if the text is not a Trojan Academy save. */
export function readProgress(text: string, levels: Level[], termIds: string[]): Progress | undefined {
  if (text.length > MAX_IMPORT_BYTES) return undefined
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return undefined
  }
  if (!isObject(raw) || own(raw, 'version') !== 1 || !isObject(own(raw, 'best'))) return undefined

  const best = own(raw, 'best') as Record<string, unknown>
  const runs = own(raw, 'runs')
  const terms = own(raw, 'terms')
  const result = emptyProgress()
  for (const level of levels) {
    const score = wholeNumber(own(best, level.id), MIN_SCORE, MAX_SCORE)
    if (score !== undefined) result.best[level.id] = score
    const run = isObject(runs) ? readRun(own(runs, level.id), level) : undefined
    if (run) result.runs[level.id] = run
  }
  result.terms = termIds.filter((id) => Array.isArray(terms) && terms.includes(id))
  return result
}
