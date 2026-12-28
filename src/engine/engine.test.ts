import { describe, expect, it } from 'vitest'
import {
  answerQuiz, answerReview, casePoints, dueReviews, emptyProgress, finishLevel, isCaseSolved, isUnlocked, MAX_IMPORT_BYTES, mergeProgress, newRun, readProgress, runScore, totalPoints,
  unlockTerms, updateRun, type Progress,
} from './progress'
import { levelScore, RANKS, standingFor } from './scoring'
import { parseInline } from './text'
import type { AttackCase, Level } from './types'

const level = (id: string, requires: string[] = []): Level => ({
  id, requires, moduleId: 1, title: id, summary: '', minutes: 10, takeaways: [], sources: [], practice: [],
  review: [{ id: 'r', prompt: '', options: [], explain: '' }],
  steps: [
    { id: 'a', type: 'text', phase: 'briefing', title: 'A', hints: ['one', 'two'] },
    { id: 'b', type: 'text', phase: 'attack', title: 'B' },
  ],
})
const levels = [level('1.1'), level('1.2', ['1.1'])]
const question = (id: string) => ({
  id, prompt: '', explain: { text: '', sources: [] },
  options: [{ id: 'yes', text: '', correct: true }, { id: 'no', text: '', correct: false }],
})
const attack = { id: 'c', quiz: [question('q1'), question('q2')] } as unknown as AttackCase
const read = (value: unknown) => readProgress(JSON.stringify(value), levels, ['http', 'dns'], [attack])

describe('scoring', () => {
  it('charges hints and mistakes and never drops below the minimum', () => {
    expect(levelScore(0, 0)).toBe(100)
    expect(levelScore(1, 2)).toBe(80)
    expect(levelScore(9, 99)).toBe(40)
  })
  it('names the rank and the distance to the next one', () => {
    expect(standingFor(0)).toEqual({ rank: RANKS[0], next: { rank: RANKS[1], missing: 100 }, progress: 0 })
    expect(standingFor(175)).toMatchObject({ rank: { tier: 'Silver' }, progress: 0.5 })
    expect(standingFor(999_999)).toEqual({ rank: RANKS.at(-1), progress: 1 })
  })
})

describe('progress', () => {
  it('keeps the best result when a level is replayed', () => {
    let p = finishLevel(updateRun(emptyProgress(), '1.1', (r) => r), '1.1')
    expect(totalPoints(p, [])).toBe(100)
    p = finishLevel(updateRun(p, '1.1', (r) => ({ ...r, mistakes: 5 })), '1.1')
    expect(totalPoints(p, [])).toBe(100)
    expect(p.runs).toEqual({})
  })
  it('counts only the first answer to a quiz question', () => {
    let p = answerQuiz(emptyProgress(), 'c', 'q1', 'no')
    p = answerQuiz(p, 'c', 'q1', 'yes')
    expect(casePoints(attack, p)).toBe(0)
    expect(isCaseSolved(attack, p)).toBe(false)
    p = answerQuiz(p, 'c', 'q2', 'yes')
    expect(totalPoints(p, [attack])).toBe(10)
    expect(isCaseSolved(attack, p)).toBe(true)
  })
  it('unlocks a level only after its requirements', () => {
    expect(isUnlocked(levels[1]!, emptyProgress())).toBe(false)
    expect(isUnlocked(levels[1]!, { ...emptyProgress(), best: { '1.1': 40 } })).toBe(true)
  })
  it('does not duplicate glossary cards', () => {
    expect(unlockTerms(unlockTerms(emptyProgress(), ['http']), ['http', 'dns']).terms).toEqual(['http', 'dns'])
  })
  it('sums hints over all steps', () => {
    expect(runScore({ ...newRun(), hints: { a: 2, b: 1 } })).toBe(70)
  })
})

describe('review questions', () => {
  const finished: Progress = { ...emptyProgress(), best: { '1.1': 80 } }
  const ids = (p: Progress, day: number) => dueReviews(p, levels, day).map((r) => r.id)

  it('come only from finished levels and return at growing intervals', () => {
    expect(ids(finished, 100)).toEqual(['1.1/r'])
    let p = answerReview(finished, '1.1/r', true, 100)
    expect(ids(p, 101)).toEqual([])
    expect(ids(p, 102)).toEqual(['1.1/r'])
    p = answerReview(p, '1.1/r', true, 102)
    expect(ids(p, 106)).toEqual([])
    expect(ids(p, 107)).toEqual(['1.1/r'])
  })
  it('come back the next day after a mistake and give points only once', () => {
    let p = answerReview(finished, '1.1/r', true, 100)
    p = answerReview(p, '1.1/r', true, 102)
    expect(totalPoints(p, [])).toBe(85)
    p = answerReview(p, '1.1/r', false, 110)
    expect(ids(p, 111)).toEqual(['1.1/r'])
    expect(totalPoints(p, [])).toBe(85)
  })
})

describe('reading saves', () => {
  it('round-trips a valid save', () => {
    const p = {
      version: 1 as const, best: { '1.1': 85 }, terms: ['http'],
      runs: { '1.2': { step: 1, solved: ['a'], hints: { a: 1 }, mistakes: 2 } },
      answers: { c: { q1: 'no' } },
      reviews: { '1.1/r': { streak: 2, due: 20000, won: true } },
      at: { '1.1': 5 }, era: 2,
    }
    expect(read(p)).toEqual(p)
  })
  it('still reads saves from before the quizzes', () => {
    expect(read({ version: 1, best: { '1.1': 85 }, terms: [], runs: {} })).toEqual({ ...emptyProgress(), best: { '1.1': 85 } })
  })
  it('rejects damaged, foreign and oversized files', () => {
    expect(readProgress('{oops', levels, [], [])).toBeUndefined()
    for (const bad of [null, [], 'x', {}, { version: 2, best: {} }, { version: 1, best: [] }]) {
      expect(read(bad)).toBeUndefined()
    }
    expect(readProgress(' '.repeat(MAX_IMPORT_BYTES + 1), levels, [], [])).toBeUndefined()
  })
  it('drops unknown ids and limits manipulated numbers', () => {
    const p = read({
      version: 1, best: { '1.1': 99999, '1.2': 'many', '9.9': 100 }, terms: ['http', '<script>', 7],
      runs: { '1.1': { step: 500, solved: ['zzz'], hints: { a: 50, b: 3 }, mistakes: -4 }, '1.2': 'x' },
      answers: { c: { q1: 'hack', q2: 'yes', q9: 'yes' }, x: { q1: 'yes' } },
      reviews: { '1.1/r': { streak: 99, due: -5, won: 'yes' }, 'zzz/r': { streak: 1, due: 1, won: true } },
    })
    expect(p).toEqual({
      version: 1, best: { '1.1': 100 }, terms: ['http'],
      runs: { '1.1': { step: 0, solved: [], hints: { a: 2 }, mistakes: 0 } },
      answers: { c: { q2: 'yes' } },
      reviews: { '1.1/r': { streak: 4, due: 0, won: false } },
      at: {}, era: 0,
    })
  })
  it('ignores prototype tricks', () => {
    const p = readProgress('{"version":1,"best":{"__proto__":{"1.1":100}}}', levels, [], [])
    expect(p?.best).toEqual({})
    expect(({} as Record<string, unknown>)['1.1']).toBeUndefined()
  })
})

it('parses inline markers and leaves other text alone', () => {
  expect(parseInline('Use `GET` in [[http|HTTP]] <b>')).toEqual([
    { kind: 'text', text: 'Use ' }, { kind: 'code', text: 'GET' }, { kind: 'text', text: ' in ' },
    { kind: 'term', termId: 'http', text: 'HTTP' }, { kind: 'text', text: ' <b>' },
  ])
})

describe('merging two devices', () => {
  const base = emptyProgress()
  const run = (step: number) => ({ step, solved: [], hints: {}, mistakes: 0 })

  it('keeps the best score, all cards and all answers', () => {
    const a = { ...base, best: { x: 60, y: 90 }, terms: ['a', 'b'], answers: { c: { q1: 'here' } } }
    const b = { ...base, best: { x: 80 }, terms: ['b', 'c'], answers: { c: { q1: 'there', q2: 'z' } } }
    const m = mergeProgress(a, b)
    expect(m.best).toEqual({ x: 80, y: 90 })
    expect(m.terms.toSorted()).toEqual(['a', 'b', 'c'])
    expect(m.answers).toEqual({ c: { q1: 'there', q2: 'z' } })
  })

  it('takes the newer run, and does not bring back a finished one', () => {
    const old = { ...base, runs: { x: run(1), y: run(3) }, at: { x: 10, y: 50 } }
    const newer = { ...base, best: { x: 70 }, runs: { y: run(2) }, at: { x: 20, y: 40 } }
    for (const m of [mergeProgress(old, newer), mergeProgress(newer, old)]) {
      expect(m.runs).toEqual({ y: run(3) })
      expect(m.at).toEqual({ x: 20, y: 50 })
    }
    expect(mergeProgress({ ...base, runs: { x: run(1) } }, base).runs).toEqual({ x: run(1) })
  })

  it('takes the review answered last, keeps earned points, and never hides a mistake', () => {
    const right = answerReview(base, 'x/q', true, 100)
    const wrongLater = answerReview(base, 'x/q', false, 103)
    const wrongSameDay = answerReview(base, 'x/q', false, 100)
    for (const wrong of [wrongLater, wrongSameDay])
      for (const m of [mergeProgress(right, wrong), mergeProgress(wrong, right)])
        expect(m.reviews['x/q']).toEqual({ ...wrong.reviews['x/q'], won: true })
  })

  it('lets a reset win over older progress', () => {
    const reset = { ...base, era: 1 }
    const old = { ...base, best: { x: 100 } }
    expect(mergeProgress(old, reset)).toEqual(reset)
    expect(mergeProgress(reset, old)).toEqual(reset)
  })

  it('changes nothing when merged twice', () => {
    const a = { ...answerReview(base, 'x/q', true, 100), best: { x: 60 }, runs: { y: run(1) }, at: { y: 5 } }
    const b = { ...base, best: { x: 90 }, at: { x: 7 } }
    const once = mergeProgress(a, b)
    expect(mergeProgress(once, b)).toEqual(once)
    expect(mergeProgress(once, once)).toEqual(once)
  })
})
