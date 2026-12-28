/**
 * The pretend servers behind the simulations. Pure functions on in-memory data:
 * nothing here can reach a network.
 */
import type { AccessRuleId, BudgetConfig, NetworkMapConfig, PortalRecord, RequestBuilderConfig, Route, RuleLabConfig } from '../engine/types'

export interface SimResponse {
  status: number
  headers: string[]
  body: string
}

const REASONS: Record<number, string> = {
  200: 'OK', 201: 'Created', 302: 'Found', 304: 'Not Modified', 400: 'Bad Request', 401: 'Unauthorized',
  403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 500: 'Internal Server Error',
}
export const statusLine = (status: number): string => `${status} ${REASONS[status] ?? ''}`.trim()

export function answerRequest(routes: Route[], method: string, path: string, body: string): SimResponse {
  const samePath = routes.filter((r) => r.path === path)
  const route = samePath.find((r) => r.method === method)
  if (route?.needsBody && !body) return { status: 400, headers: [], body: 'The request has no body. Nothing to create.' }
  if (route) return { status: route.status, headers: route.headers ?? [], body: route.body }
  if (samePath.length)
    return {
      status: 405,
      headers: [`Allow: ${samePath.map((r) => r.method).join(', ')}`],
      body: `${method} is not supported here.`,
    }
  return { status: 404, headers: [], body: 'There is nothing at this path.' }
}

type Goal = RequestBuilderConfig['goals'][number]
export const goalMet = (goal: Goal, method: string, path: string, status: number): boolean =>
  goal.expect.status === status &&
  (goal.expect.method === undefined || goal.expect.method === method) &&
  (goal.expect.path === undefined || goal.expect.path === path)

/** The deliberately vulnerable portal: it checks that someone is signed in, never who. */
export function vulnerablePortal(records: PortalRecord[], user: string | undefined, id: number): SimResponse & { record?: PortalRecord } {
  if (!user) return { status: 401, headers: [], body: 'Please sign in.' }
  const record = records.find((r) => r.id === id)
  if (!record) return { status: 404, headers: [], body: 'No such customer.' }
  return { status: 200, headers: [], body: '', record }
}

export interface AccessCase {
  who: string
  user: 'owner' | 'other' | 'support' | 'nobody'
  /** Does this person know the record's real address, or are they guessing? */
  knowsAddress: boolean
  allowed: boolean
}

export const ACCESS_CASES: AccessCase[] = [
  { who: 'The customer opens their own record', user: 'owner', knowsAddress: true, allowed: true },
  { who: 'Another customer guesses the ID', user: 'other', knowsAddress: false, allowed: false },
  { who: 'Another customer has a forwarded link', user: 'other', knowsAddress: true, allowed: false },
  { who: 'Someone who is not signed in', user: 'nobody', knowsAddress: true, allowed: false },
  { who: 'A support agent helps the customer', user: 'support', knowsAddress: true, allowed: true },
]

export function applyRule(rule: AccessRuleId, { user, knowsAddress }: AccessCase): number {
  if (user === 'nobody') return 401
  switch (rule) {
    case 'login-only':
    case 'hidden-in-ui': // A change in the browser does not change what the server does.
      return 200
    case 'random-ids':
      return knowsAddress ? 200 : 404
    case 'owner-only':
      return user === 'owner' ? 200 : 403
    case 'owner-or-support':
      return user === 'owner' || user === 'support' ? 200 : 403
  }
}

export const rulePasses = (rule: AccessRuleId): boolean =>
  ACCESS_CASES.every((c) => (applyRule(rule, c) === 200) === c.allowed)

// --- Password lab ------------------------------------------------------------

/** On average, the right guess comes after half of all possibilities. A rate of 0 means nothing has to be guessed. */
export const crackSeconds = (guesses: number, rate: number): number => (rate === 0 ? 0 : guesses / 2 / rate)

export function duration(seconds: number): string {
  if (seconds < 1) return seconds === 0 ? 'No guessing needed' : 'Less than a second'
  const units: [string, number][] = [['year', 31_557_600], ['day', 86_400], ['hour', 3600], ['minute', 60], ['second', 1]]
  const [name, size] = units.find(([, s]) => seconds >= s) ?? ['second', 1]
  const count = Math.round(seconds / size)
  return `About ${count.toLocaleString('en')} ${name}${count === 1 ? '' : 's'}`
}

// --- Network map ---------------------------------------------------------------

/** Everything an infection reaches over open connections. */
export function spread(links: NetworkMapConfig['links'], closed: string[], start: string): string[] {
  const reached = [start]
  for (const id of reached)
    for (const l of links) {
      if (closed.includes(l.id)) continue
      const next = l.from === id ? l.to : l.to === id ? l.from : undefined
      if (next !== undefined && !reached.includes(next)) reached.push(next)
    }
  return reached
}

export function judgeNetwork(config: NetworkMapConfig, closed: string[]) {
  const reached = spread(config.links, closed, config.start)
  return {
    lost: config.protect.filter((id) => reached.includes(id)),
    broken: config.links.filter((l) => l.needed && closed.includes(l.id)),
  }
}

// --- Rule lab --------------------------------------------------------------------

/** A case passes if at least one active rule allows it. Returns the cases that went wrong. */
export function judgeRules(config: RuleLabConfig, active: string[]) {
  const allowed = new Set(config.rules.filter((r) => active.includes(r.id)).flatMap((r) => r.allows))
  return config.cases.map((c) => ({ ...c, passes: allowed.has(c.id), right: allowed.has(c.id) === c.wanted }))
}

// --- Budget ------------------------------------------------------------------------

export function judgeBudget(config: BudgetConfig, chosen: string[]) {
  const picked = config.measures.filter((m) => chosen.includes(m.id))
  const covered = new Set(picked.flatMap((m) => m.covers))
  return { cost: picked.reduce((sum, m) => sum + m.cost, 0), open: config.risks.filter((r) => !covered.has(r.id)) }
}
