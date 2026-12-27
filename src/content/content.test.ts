import { describe, expect, it } from 'vitest'
import { termsIn } from '../engine/text'
import { PHASES } from '../engine/types'
import { ACCESS_CASES, answerRequest, applyRule, goalMet, rulePasses, vulnerablePortal } from '../sims/servers'
import { cases } from './cases'
import { tiers } from './curriculum'
import { glossary } from './glossary'
import { levels } from './levels'
import { sources } from './sources'

const unique = (ids: string[]) => new Set(ids).size === ids.length

it('has 22 modules, and levels only use known modules and earlier levels', () => {
  const modules = tiers.flatMap((t) => t.modules.map((m) => m.id))
  expect(modules).toEqual(Array.from({ length: 22 }, (_, i) => i + 1))
  levels.forEach((level, i) => {
    expect(modules).toContain(level.moduleId)
    const earlier = levels.slice(0, i).map((l) => l.id)
    for (const id of level.requires) expect(earlier).toContain(id)
  })
  expect(unique(levels.map((l) => l.id))).toBe(true)
  expect(unique(glossary.map((t) => t.id))).toBe(true)
  expect(unique(cases.map((c) => c.id))).toBe(true)
})

describe.each(levels)('level $id', (level) => {
  it('has all five phases in order and unique step ids', () => {
    const order = level.steps.map((s) => PHASES.indexOf(s.phase))
    expect(order).toEqual(order.toSorted((a, b) => a - b))
    expect(new Set(order).size).toBe(PHASES.length)
    expect(unique(level.steps.map((s) => s.id))).toBe(true)
  })

  it('refers only to existing glossary terms and sources', () => {
    const terms = glossary.map((t) => t.id)
    for (const step of level.steps) for (const id of termsIn(step)) expect(terms).toContain(id)
    expect(level.sources.length).toBeGreaterThan(0)
    for (const id of level.sources) expect(sources.map((s) => s.id)).toContain(id)
  })

  it('can be solved', () => {
    for (const step of level.steps) {
      if (step.type === 'choice') expect(step.options.filter((o) => o.correct)).toHaveLength(1)
      if (step.type === 'decision') expect(step.options.filter((o) => o.verdict === 'strong')).toHaveLength(1)
      if (step.type !== 'sim') continue
      const { sim } = step
      switch (sim.kind) {
        case 'request-builder':
          for (const goal of sim.goals) {
            const reachable = sim.methods.some((m) => sim.paths.some((p) =>
              ['', ...sim.bodies.map((b) => b.content)].some((b) =>
                goalMet(goal, m, p, answerRequest(sim.routes, m, p, b).status))))
            expect(reachable, goal.id).toBe(true)
          }
          break
        case 'devtools': {
          const evidence = [...sim.elements, ...sim.network, ...sim.storage]
          expect(unique(evidence.map((e) => e.id))).toBe(true)
          expect(evidence.some((e) => e.finding)).toBe(true)
          break
        }
        case 'portal':
          expect(sim.records.some((r) => r.owner === sim.user)).toBe(true)
          expect(sim.records.some((r) => r.owner !== sim.user)).toBe(true)
          break
        case 'access-rule':
          expect(sim.options.filter((o) => rulePasses(o.id))).toHaveLength(1)
      }
    }
  })
})

describe.each(cases)('case $id', (attack) => {
  const claims = [...attack.attack, ...attack.response, ...attack.ransom.claims, ...attack.quiz.map((q) => q.explain)]
  const statements = [...claims, ...attack.timeline, ...attack.damage, ...attack.better]

  it('backs every statement with a listed source, and uses every source', () => {
    const known = attack.sources.map((s) => s.id)
    for (const statement of statements) {
      expect(statement.sources.length).toBeGreaterThan(0)
      for (const id of statement.sources) expect(known).toContain(id)
    }
    const used = new Set(statements.flatMap((s) => s.sources))
    expect(known.filter((id) => !used.has(id))).toEqual([])
    expect(unique(known)).toBe(true)
    for (const s of attack.sources) expect(s.url).toMatch(/^https:\/\//)
  })

  it('has one to four quiz questions with exactly one correct answer', () => {
    expect(attack.quiz.length).toBeGreaterThanOrEqual(1)
    expect(attack.quiz.length).toBeLessThanOrEqual(4)
    expect(unique(attack.quiz.map((q) => q.id))).toBe(true)
    for (const q of attack.quiz) {
      expect(q.options.filter((o) => o.correct)).toHaveLength(1)
      expect(unique(q.options.map((o) => o.id))).toBe(true)
    }
  })

  it('refers only to existing glossary terms and levels', () => {
    for (const id of termsIn(attack)) expect(glossary.map((t) => t.id)).toContain(id)
    for (const { id } of attack.levels) expect(levels.map((l) => l.id)).toContain(id)
  })
})

describe('simulated servers', () => {
  it('answers unknown paths, wrong methods and empty bodies like a real server', () => {
    const routes = [{ method: 'POST', path: '/a', status: 201, body: '', needsBody: true }]
    expect(answerRequest(routes, 'GET', '/b', '').status).toBe(404)
    expect(answerRequest(routes, 'GET', '/a', '')).toMatchObject({ status: 405, headers: ['Allow: POST'] })
    expect(answerRequest(routes, 'POST', '/a', '').status).toBe(400)
    expect(answerRequest(routes, 'POST', '/a', 'x').status).toBe(201)
  })

  it('leaks foreign records in the vulnerable portal, but not to signed-out visitors', () => {
    const records = [{ id: 1, owner: 'me', fields: [] }, { id: 2, owner: 'you', fields: [] }]
    expect(vulnerablePortal(records, 'me', 2).record?.owner).toBe('you')
    expect(vulnerablePortal(records, undefined, 2)).toMatchObject({ status: 401 })
    expect(vulnerablePortal(records, undefined, 2).record).toBeUndefined()
    expect(vulnerablePortal(records, 'me', 3).status).toBe(404)
  })

  it('refuses every unwanted request once the fix is in place', () => {
    for (const c of ACCESS_CASES) expect(applyRule('owner-or-support', c) === 200).toBe(c.allowed)
    expect(rulePasses('login-only')).toBe(false)
  })
})
