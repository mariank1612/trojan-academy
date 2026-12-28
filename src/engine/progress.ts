import { levelScore, MAX_SCORE, MIN_SCORE, QUIZ_POINTS, REVIEW_POINTS } from './scoring'
import type { AttackCase, Level, ReviewQuestion } from './types'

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
  /** Chosen option per question, per case. Each question is answered once. */
  answers: Record<string, Record<string, string>>
  /** Review questions answered so far, by `level id/question id`. */
  reviews: Record<string, Review>
  /** When each level was last worked on or finished, in ms. Decides which device has the newer run. */
  at: Record<string, number>
  /** Goes up with every reset. A higher era replaces older progress instead of merging with it. */
  era: number
}

export interface Review {
  /** How often in a row it was right. Decides the next interval. */
  streak: number
  /** Day number, see `today`. */
  due: number
  /** It has been right at least once, so its points are earned. */
  won: boolean
}

export const emptyProgress = (): Progress => ({ version: 1, best: {}, terms: [], runs: {}, answers: {}, reviews: {}, at: {}, era: 0 })
export const newRun = (): Run => ({ step: 0, solved: [], hints: {}, mistakes: 0 })

export const hintsUsed = (run: Run): number => Object.values(run.hints).reduce((sum, n) => sum + n, 0)
export const runScore = (run: Run): number => levelScore(hintsUsed(run), run.mistakes)

export const isCaseSolved = (attack: AttackCase, p: Progress): boolean =>
  attack.quiz.every((q) => p.answers[attack.id]?.[q.id] !== undefined)

export const casePoints = (attack: AttackCase, p: Progress): number =>
  attack.quiz.filter((q) => q.options.some((o) => o.correct && o.id === p.answers[attack.id]?.[q.id])).length * QUIZ_POINTS

export const totalPoints = (p: Progress, cases: AttackCase[]): number =>
  Object.values(p.best).reduce((sum, n) => sum + n, 0) + cases.reduce((sum, c) => sum + casePoints(c, p), 0) +
  Object.values(p.reviews).filter((r) => r.won).length * REVIEW_POINTS

/** The first answer counts. Later ones are ignored, because the solution is known by then. */
export function answerQuiz(p: Progress, caseId: string, questionId: string, optionId: string): Progress {
  const own = p.answers[caseId] ?? {}
  if (own[questionId] !== undefined) return p
  return { ...p, answers: { ...p.answers, [caseId]: { ...own, [questionId]: optionId } } }
}

// --- Review questions --------------------------------------------------------

/** Days until a question comes back, by streak. */
const REVIEW_DAYS = [1, 2, 5, 12, 30]

export const today = (): number => Math.floor(Date.now() / 86_400_000)

export interface DueReview { id: string; level: Level; question: ReviewQuestion }

/** Questions from finished levels, longest overdue first and new ones last. Levels are mixed. */
export function dueReviews(p: Progress, levels: Level[], day: number): DueReview[] {
  const finished = levels.filter((l) => p.best[l.id] !== undefined)
  const rounds = Math.max(0, ...finished.map((l) => l.review.length))
  const mixed = Array.from({ length: rounds }, (_, i) =>
    finished.flatMap((level) => {
      const question = level.review[i]
      return question ? [{ id: `${level.id}/${question.id}`, level, question }] : []
    })).flat()
  return mixed
    .filter(({ id }) => (p.reviews[id]?.due ?? day) <= day)
    .toSorted((a, b) => (p.reviews[a.id]?.due ?? day + 1) - (p.reviews[b.id]?.due ?? day + 1))
}

export function answerReview(p: Progress, id: string, right: boolean, day: number): Progress {
  const old = p.reviews[id]
  const streak = right ? Math.min((old?.streak ?? 0) + 1, REVIEW_DAYS.length - 1) : 0
  const review = { streak, due: day + (REVIEW_DAYS[streak] ?? 1), won: right || (old?.won ?? false) }
  return { ...p, reviews: { ...p.reviews, [id]: review } }
}

export const isUnlocked = (level: Level, p: Progress): boolean =>
  level.requires.every((id) => p.best[id] !== undefined)

export function updateRun(p: Progress, levelId: string, change: (run: Run) => Run, now = Date.now()): Progress {
  return { ...p, runs: { ...p.runs, [levelId]: change(p.runs[levelId] ?? newRun()) }, at: { ...p.at, [levelId]: now } }
}

export function unlockTerms(p: Progress, terms: string[]): Progress {
  const fresh = terms.filter((t) => !p.terms.includes(t))
  return fresh.length ? { ...p, terms: [...p.terms, ...fresh] } : p
}

/** Ends the run. Only an improvement changes the stored score, so replays cannot farm points. */
export function finishLevel(p: Progress, levelId: string, now = Date.now()): Progress {
  const run = p.runs[levelId]
  if (!run) return p
  const { [levelId]: _finished, ...runs } = p.runs
  return { ...p, runs, at: { ...p.at, [levelId]: now }, best: { ...p.best, [levelId]: Math.max(p.best[levelId] ?? 0, runScore(run)) } }
}

// --- Combining two devices ---------------------------------------------------

const answeredOn = (r: Review): number => r.due - (REVIEW_DAYS[r.streak] ?? 1)

function mergeReview(a: Review | undefined, b: Review | undefined): Review | undefined {
  if (!a || !b) return a ?? b
  // On the same day, the lower streak wins, so that a mistake is never lost.
  const newer = answeredOn(a) - answeredOn(b) || b.streak - a.streak
  return { ...(newer >= 0 ? a : b), won: a.won || b.won }
}

/** Joins the progress of two devices. Nothing earned is lost. If case answers differ, `remote` counts. */
export function mergeProgress(local: Progress, remote: Progress): Progress {
  if (local.era !== remote.era) return local.era > remote.era ? local : remote
  const result: Progress = { ...emptyProgress(), era: local.era, terms: [...new Set([...remote.terms, ...local.terms])] }
  const keys = (pick: (p: Progress) => object) => new Set([...Object.keys(pick(remote)), ...Object.keys(pick(local))])

  for (const id of keys((p) => p.best)) result.best[id] = Math.max(local.best[id] ?? 0, remote.best[id] ?? 0)
  for (const id of keys((p) => p.answers)) result.answers[id] = { ...local.answers[id], ...remote.answers[id] }
  for (const id of keys((p) => p.reviews)) {
    const review = mergeReview(local.reviews[id], remote.reviews[id])
    if (review) result.reviews[id] = review
  }
  for (const id of keys((p) => ({ ...p.at, ...p.runs }))) {
    const [here, there] = [local.at[id] ?? 0, remote.at[id] ?? 0]
    // A newer entry without a run means: finished there. Older saves have no times, so any run is kept.
    const run = here === there ? (remote.runs[id] ?? local.runs[id]) : (here > there ? local : remote).runs[id]
    if (run) result.runs[id] = run
    if (here || there) result.at[id] = Math.max(here, there)
  }
  return result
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
export function readProgress(text: string, levels: Level[], termIds: string[], cases: AttackCase[]): Progress | undefined {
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
  const answers = own(raw, 'answers')
  const reviews = own(raw, 'reviews')
  const at = own(raw, 'at')
  const result = emptyProgress()
  result.era = wholeNumber(own(raw, 'era'), 0, 1_000_000) ?? 0
  for (const level of levels) {
    const time = isObject(at) ? wholeNumber(own(at, level.id), 0, Number.MAX_SAFE_INTEGER) : undefined
    if (time) result.at[level.id] = time
    const score = wholeNumber(own(best, level.id), MIN_SCORE, MAX_SCORE)
    if (score !== undefined) result.best[level.id] = score
    const run = isObject(runs) ? readRun(own(runs, level.id), level) : undefined
    if (run) result.runs[level.id] = run
    for (const question of level.review) {
      const id = `${level.id}/${question.id}`
      const review = isObject(reviews) ? own(reviews, id) : undefined
      if (!isObject(review)) continue
      result.reviews[id] = {
        streak: wholeNumber(own(review, 'streak'), 0, REVIEW_DAYS.length - 1) ?? 0,
        due: wholeNumber(own(review, 'due'), 0, 100_000) ?? 0,
        won: own(review, 'won') === true,
      }
    }
  }
  for (const attack of cases) {
    const chosen = isObject(answers) ? own(answers, attack.id) : undefined
    if (!isObject(chosen)) continue
    const known: Record<string, string> = {}
    for (const q of attack.quiz) {
      const option = q.options.find((o) => o.id === own(chosen, q.id))
      if (option) known[q.id] = option.id
    }
    if (Object.keys(known).length) result.answers[attack.id] = known
  }
  result.terms = termIds.filter((id) => Array.isArray(terms) && terms.includes(id))
  return result
}
