import { describe, expect, it } from 'vitest'
import { termsIn } from '../engine/text'
import { PHASES } from '../engine/types'
import { ACCESS_CASES, answerRequest, crackSeconds, duration, applyRule, goalMet, judgeBudget, judgeNetwork, judgeRules, rulePasses, vulnerablePortal } from '../sims/servers'
import { cases } from './cases'
import { keyFigures, statisticSources, topics } from './statistics'
import { tiers } from './curriculum'
import { glossary } from './glossary'
import { levels } from './levels'
import { sources } from './sources'

const unique = (ids: string[]) => new Set(ids).size === ids.length
const subsets = (ids: string[]) => Array.from({ length: 2 ** ids.length }, (_, n) => ids.filter((_, i) => n & (1 << i)))

it('has 20 modules and a finale, all with a boss level, and levels only use known modules and earlier levels', () => {
  const modules = tiers.flatMap((t) => t.modules.map((m) => m.id))
  expect(modules).toEqual(Array.from({ length: 23 }, (_, i) => i + 1).filter((id) => id !== 10 && id !== 12))
  for (const id of modules) expect(levels.some((l) => l.moduleId === id && l.boss)).toBe(true)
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

  it('has two review questions with one correct answer each', () => {
    expect(level.review).toHaveLength(2)
    expect(unique(level.review.map((q) => q.id))).toBe(true)
    for (const q of level.review) expect(q.options.filter((o) => o.correct)).toHaveLength(1)
  })

  it('can be solved', () => {
    for (const step of level.steps) {
      if (step.type === 'match') {
        expect(unique(step.pairs.map((p) => p.left))).toBe(true)
        expect(unique(step.pairs.map((p) => p.right))).toBe(true)
      }
      if (step.type === 'order') expect(unique(step.items.map((i) => i.id))).toBe(true)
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
          break
        case 'triage': {
          const buckets = sim.buckets.map((b) => b.id)
          expect(unique(sim.items.map((i) => i.id))).toBe(true)
          for (const item of sim.items) {
            expect(buckets).toContain(item.answer)
            expect(unique(item.facts.map((f) => f.label))).toBe(true)
          }
          // Every bucket is used, so none can be ruled out for free.
          expect(new Set(sim.items.map((i) => i.answer)).size).toBe(buckets.length)
          break
        }
        case 'terminal':
          for (const goal of sim.goals) expect(sim.commands.map((c) => c.id)).toContain(goal.command)
          expect(unique(sim.goals.map((g) => g.command))).toBe(true)
          break
        case 'input-lab':
          for (const v of sim.versions) {
            expect(v.template.split('{input}')).toHaveLength(2)
            for (const i of sim.inputs) expect(v.results[i.id]?.length, `${v.id}/${i.id}`).toBeGreaterThan(0)
          }
          for (const goal of sim.goals) {
            expect(sim.inputs.map((i) => i.id)).toContain(goal.input)
            expect(sim.versions.map((v) => v.id)).toContain(goal.version)
          }
          break
        case 'network-map': {
          const nodes = sim.nodes.map((n) => n.id)
          for (const l of sim.links) expect(nodes).toEqual(expect.arrayContaining([l.from, l.to]))
          // Untouched, everything is lost. Closing all connections nobody needs is a solution.
          expect(judgeNetwork(sim, []).lost).toEqual(sim.protect)
          const spare = sim.links.filter((l) => !l.needed).map((l) => l.id)
          expect(judgeNetwork(sim, spare)).toEqual({ lost: [], broken: [] })
          break
        }
        case 'rule-lab': {
          const solves = (active: string[]) => judgeRules(sim, active).every((c) => c.right)
          for (const r of sim.rules) for (const id of r.allows) expect(sim.cases.map((c) => c.id)).toContain(id)
          expect(unique(sim.cases.map((c) => c.id))).toBe(true)
          expect(solves(sim.start), 'already solved at the start').toBe(false)
          expect(subsets(sim.rules.map((r) => r.id)).some(solves)).toBe(true)
          break
        }
        case 'budget': {
          for (const m of sim.measures) for (const id of m.covers) expect(sim.risks.map((r) => r.id)).toContain(id)
          const all = sim.measures.map((m) => m.id)
          expect(judgeBudget(sim, all).cost).toBeGreaterThan(sim.budget)
          const plans = subsets(all).map((c) => judgeBudget(sim, c)).filter((p) => p.cost <= sim.budget && !p.open.length)
          expect(plans.length).toBeGreaterThan(0)
          break
        }
        case 'password-lab':
          for (const goal of sim.goals) {
            expect(sim.passwords.map((p) => p.id)).toContain(goal.password)
            expect(sim.storages.map((s) => s.id)).toContain(goal.storage)
          }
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

it('uses every glossary term and source at least once', () => {
  const used = new Set([...levels.flatMap((l) => termsIn(l.steps)), ...cases.flatMap((c) => termsIn(c))])
  expect(glossary.map((t) => t.id).filter((id) => !used.has(id))).toEqual([])
  const cited = new Set(levels.flatMap((l) => l.sources))
  expect(sources.map((s) => s.id).filter((id) => !cited.has(id))).toEqual([])
})

it('ends a module with exactly one boss, as its last level', () => {
  for (const level of levels.filter((l) => l.boss)) {
    const own = levels.filter((l) => l.moduleId === level.moduleId)
    expect(own.filter((l) => l.boss)).toHaveLength(1)
    expect(own.at(-1)).toBe(level)
  }
})

it('computes times in the password lab that match the level texts', () => {
  expect(duration(crackSeconds(95 ** 8, 1e11))).toBe('About 9 hours')
  expect(duration(crackSeconds(1e6, 1e4))).toBe('About 50 seconds')
  expect(crackSeconds(7776 ** 6, 1e11) / 31_557_600).toBeGreaterThan(1000)
  expect(duration(crackSeconds(1e6, 0))).toBe('No guessing needed')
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

describe('statistics', () => {
  const charts = topics.flatMap((t) => t.charts)
  const records = topics.flatMap((t) => t.records ?? [])

  it('name a known source for every figure and use every source', () => {
    const known = statisticSources.map((s) => s.id)
    const cited = [...keyFigures, ...charts, ...records].map((x) => x.sources)
    for (const ids of cited) expect(ids.length).toBeGreaterThan(0)
    expect(unique(known)).toBe(true)
    expect([...new Set(cited.flat())].sort()).toEqual([...known].sort())
  })
  it('have unique ids, bars that fit and labels that match their value', () => {
    expect(unique([...topics, ...charts].map((x) => x.id))).toBe(true)
    for (const c of charts) {
      expect(unique(c.bars.map((b) => b.label))).toBe(true)
      for (const b of c.bars) {
        expect(b.value).toBeGreaterThan(0)
        expect(b.value).toBeLessThanOrEqual(c.max)
        expect(Math.abs(Number(b.shown.replace(/[^0-9.]/g, '')) - b.value)).toBeLessThan(0.051)
        if (b.shown.endsWith('%')) expect(c.max).toBe(100)
      }
    }
  })
  it('link only to cases and terms that exist', () => {
    const terms = glossary.map((g) => g.id)
    for (const id of termsIn([keyFigures, topics])) expect(terms).toContain(id)
    for (const r of records) if (r.caseId) expect(cases.map((c) => c.id)).toContain(r.caseId)
  })
})
