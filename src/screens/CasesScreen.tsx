import { cases } from '../content/cases'
import type { RansomStatus } from '../engine/types'

export const RANSOM_LABEL: Record<RansomStatus, string> = {
  paid: 'Paid',
  'not-paid': 'Not paid',
  unknown: 'Not publicly known',
  'not-applicable': 'No ransom involved',
}

export function CasesScreen() {
  return (
    <div className="py-10">
      <h1 className="text-3xl font-semibold">Real attacks</h1>
      <p className="mt-3 max-w-[62ch] leading-relaxed text-ash">
        What happened, what it cost and what would have helped. The levels are fiction, these cases are not. Do not rank them by
        cost: some figures show the loss of one company, others the loss of a whole economy.
      </p>
      <ul className="mt-10 space-y-4">
        {cases.map((c) => (
          <li key={c.id}>
            <a href={`#/cases/${c.id}`} className="group grid gap-5 border border-edge bg-panel p-5 hover:border-signal md:grid-cols-[3fr_2fr] md:gap-10">
              <div>
                <p className="font-mono text-xs text-ash">{c.year}, {c.sector}</p>
                <h2 className="mt-1 text-xl font-semibold group-hover:underline group-hover:decoration-signal group-hover:underline-offset-4">{c.name}</h2>
                <p className="mt-2 leading-relaxed">{c.summary}</p>
              </div>
              <dl className="space-y-3 text-[15px] md:border-l md:border-line md:pl-6">
                <div><dt className="font-mono text-xs text-ash">Attack</dt><dd>{c.attackType}</dd></div>
                <div><dt className="font-mono text-xs text-ash">Damage</dt><dd>{c.headlineCost.amount} <span className="text-ash">({c.headlineCost.meaning})</span></dd></div>
                <div><dt className="font-mono text-xs text-ash">Ransom</dt><dd>{RANSOM_LABEL[c.ransom.status]}</dd></div>
              </dl>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
