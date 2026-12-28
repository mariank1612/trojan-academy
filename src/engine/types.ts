/** Shapes of all level content. Levels are plain data; the UI picks a component per step type. */

export const PHASES = ['briefing', 'attack', 'understand', 'defend', 'decide'] as const
export type Phase = (typeof PHASES)[number]

/**
 * Text fields support two inline markers:
 *   `code`                  monospace
 *   [[term-id|shown text]]  glossary term, tappable, unlocks its card
 */
export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'code'; title: string; lines: string[] }
  | { kind: 'log'; title: string; lines: string[] }
  | { kind: 'facts'; title: string; rows: { label: string; value: string }[] }
  | { kind: 'note'; text: string }

interface StepBase {
  id: string
  phase: Phase
  title: string
  intro?: Block[]
  hints?: string[]
}

export interface TextStep extends StepBase {
  type: 'text'
}

export interface ChoiceStep extends StepBase {
  type: 'choice'
  prompt: string
  options: { id: string; text: string; correct: boolean; feedback: string }[]
}

export interface MatchStep extends StepBase {
  type: 'match'
  prompt: string
  pairs: { id: string; left: string; right: string; why: string }[]
}

export type Verdict = 'strong' | 'workable' | 'weak'

export interface DecisionStep extends StepBase {
  type: 'decision'
  prompt: string
  options: { id: string; text: string; verdict: Verdict; feedback: string }[]
}

export interface SimStep extends StepBase {
  type: 'sim'
  sim: SimConfig
}

/** `items` are listed in the right order. The UI shuffles them. */
export interface OrderStep extends StepBase {
  type: 'order'
  prompt: string
  items: { id: string; text: string; why: string }[]
}

export type Step = TextStep | ChoiceStep | MatchStep | OrderStep | DecisionStep | SimStep

export type SimConfig = RequestBuilderConfig | DevToolsConfig | PortalConfig | AccessRuleConfig | TriageConfig | TerminalConfig | PasswordLabConfig | InputLabConfig | NetworkMapConfig | RuleLabConfig | BudgetConfig

// --- Request builder -------------------------------------------------------

export interface Route {
  method: string
  path: string
  status: number
  headers?: string[]
  body: string
  /** If set, a request without a body gets a 400 instead. */
  needsBody?: boolean
}

export interface RequestBuilderConfig {
  kind: 'request-builder'
  host: string
  methods: string[]
  paths: string[]
  bodies: { id: string; label: string; content: string }[]
  routes: Route[]
  goals: {
    id: string
    text: string
    expect: { method?: string; path?: string; status: number }
    explain: string
  }[]
}

// --- DevTools --------------------------------------------------------------

/** Anything the player can flag. Exactly one of `finding` or `harmless` explains it. */
export type Evidence = { id: string } & (
  | { finding: { title: string; why: string }; harmless?: never }
  | { harmless: string; finding?: never }
)

export interface DevToolsConfig {
  kind: 'devtools'
  url: string
  page: { heading: string; rows: { label: string; value: string }[]; footer: string }
  elements: (Evidence & { indent: number; code: string })[]
  network: (Evidence & {
    method: string
    path: string
    status: number
    type: string
    requestHeaders: string[]
    responseHeaders: string[]
    body: string
  })[]
  storage: (Evidence & { area: 'Cookies' | 'Local storage'; name: string; value: string; flags: string })[]
}

// --- Customer portal -------------------------------------------------------

export interface PortalRecord {
  id: number
  owner: string
  fields: { label: string; value: string }[]
}

export interface PortalConfig {
  kind: 'portal'
  host: string
  records: PortalRecord[]
  user: string
  goals: { id: 'own-record' | 'foreign-record' | 'missing-record' | 'signed-out'; text: string; explain: string }[]
}

export interface AccessRuleConfig {
  kind: 'access-rule'
  options: { id: AccessRuleId; label: string; code: string; feedback: string }[]
}

export type AccessRuleId = 'login-only' | 'hidden-in-ui' | 'random-ids' | 'owner-only' | 'owner-or-support'

// --- Triage: read items and sort them -----------------------------------------

export interface TriageConfig {
  kind: 'triage'
  label: string
  buckets: { id: string; label: string }[]
  items: {
    id: string
    title: string
    /** With `reveal`, the value stays hidden behind a button with that label. */
    facts: { label: string; value: string; reveal?: string }[]
    text?: string
    /** Bucket id. */
    answer: string
    why: string
    /** Shown after a wrong try. */
    nudge?: string
  }[]
}

// --- Terminal ----------------------------------------------------------------

export interface TerminalConfig {
  kind: 'terminal'
  host: string
  commands: { id: string; command: string; output: string[] }[]
  /** `command` is the id of the one command that answers the goal. */
  goals: { id: string; text: string; command: string; explain: string }[]
}

// --- Password lab --------------------------------------------------------------

export interface PasswordLabConfig {
  kind: 'password-lab'
  passwords: { id: string; label: string; note: string; guesses: number }[]
  /** `rate` is guesses per second. 0 means the password can simply be read. */
  storages: { id: string; label: string; note: string; rate: number }[]
  goals: { id: string; text: string; password: string; storage: string; explain: string }[]
}

// --- Input lab: what happens to text a visitor types ----------------------------

export interface InputLabConfig {
  kind: 'input-lab'
  host: string
  /** Name of the input field. */
  field: string
  button: string
  resultTitle: string
  /** Heading above the versions, if they are not server versions. */
  versionLabel?: string
  inputs: { id: string; label: string; value: string }[]
  versions: {
    id: string
    label: string
    caption: string
    /** `{input}` marks where the text lands. */
    template: string
    /** Show the input with HTML characters replaced. */
    encode?: boolean
    /** Output lines per input id. */
    results: Record<string, string[]>
  }[]
  goals: { id: string; text: string; input: string; version: string; explain: string }[]
}

// --- Network map ------------------------------------------------------------------

export interface NetworkMapConfig {
  kind: 'network-map'
  /** Positions in a 320 by 250 drawing. */
  nodes: { id: string; label: string; x: number; y: number }[]
  /** `needed` says what stops working if the connection is closed. */
  links: { id: string; from: string; to: string; use: string; needed?: string }[]
  start: string
  protect: string[]
  goal: string
  watched: string
  explain: string
}

// --- Rule lab: everything is blocked unless a rule allows it --------------------------

export interface RuleLabConfig {
  kind: 'rule-lab'
  label: string
  rules: { id: string; label: string; code: string; allows: string[] }[]
  /** Ids of the rules that are on at the beginning. */
  start: string[]
  cases: { id: string; who: string; wanted: boolean; why: string }[]
  explain: string
}

// --- Budget: cover every risk without spending too much ------------------------------

export interface BudgetConfig {
  kind: 'budget'
  /** In euros. */
  budget: number
  risks: { id: string; label: string; note: string }[]
  measures: { id: string; label: string; note: string; cost: number; covers: string[] }[]
  explain: string
}

// --- Levels and curriculum -------------------------------------------------

/** Asked again after the level, at growing intervals. */
export interface ReviewQuestion {
  id: string
  prompt: string
  options: { id: string; text: string; correct: boolean }[]
  explain: string
}

export interface Level {
  id: string
  moduleId: number
  title: string
  summary: string
  minutes: number
  /** Levels that must be finished first. */
  requires: string[]
  /** Ends a module and mixes everything from it. A module with a boss is complete. */
  boss?: boolean
  steps: Step[]
  review: ReviewQuestion[]
  takeaways: string[]
  sources: string[]
  practice: { label: string; url: string }[]
}

export interface Module {
  id: number
  title: string
  topics: string
  track: 'core' | 'deep-dive'
}

export interface Tier {
  id: number
  title: string
  modules: Module[]
}

export interface Term {
  id: string
  name: string
  category: 'Web basics' | 'Browser' | 'Access' | 'Network' | 'Attacks' | 'Defense' | 'Cryptography' | 'Risk'
  text: string
}

export interface Source {
  id: string
  label: string
  url: string
}

// --- Real-world cases --------------------------------------------------------

/**
 * A statement about a real attack. `sources` are ids from the case's own source list.
 * `reported` marks press reports or statements by individuals that nobody responsible has confirmed.
 */
export interface Claim {
  text: string
  sources: string[]
  reported?: boolean
}

export type RansomStatus = 'paid' | 'not-paid' | 'unknown' | 'not-applicable'

/** Asked before the case is revealed. The player sees `briefing` and earlier answers, nothing else. */
export interface QuizQuestion {
  id: string
  prompt: string
  options: { id: string; text: string; correct: boolean }[]
  /** Shown after any answer. */
  explain: Claim
}

export interface AttackCase {
  id: string
  name: string
  year: number
  sector: string
  attackType: string
  /** Shown before the quiz is done, so it must not give answers away. */
  briefing: string
  quiz: QuizQuestion[]
  summary: string
  /** The one figure shown in the overview. Always says whose loss it is. */
  headlineCost: { amount: string; meaning: string }
  ransom: { status: RansomStatus; claims: Claim[] }
  timeline: { date: string; text: string; sources: string[] }[]
  attack: Claim[]
  damage: { amount: string; meaning: string; origin: string; sources: string[] }[]
  /** Our own judgement in hindsight, backed by general guidance. */
  better: { title: string; text: string; sources: string[] }[]
  response: Claim[]
  lesson: string
  levels: { id: string; why: string }[]
  sources: { id: string; label: string; url: string }[]
}
