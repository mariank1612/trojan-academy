import { cases } from '../content/cases'
import { casePoints, isCaseSolved, type Progress } from '../engine/progress'
import { QUIZ_POINTS } from '../engine/scoring'
import type { RansomStatus } from '../engine/types'

export const RANSOM_LABEL: Record<RansomStatus, string> = {
  paid: 'Paid',
  'not-paid': 'Not paid',
  unknown: 'Not publicly known',
  'not-applicable': 'No ransom involved',
}

export function CasesScreen({ progress }: { progress: Progress }) {
  const solvedCount = cases.filter((c) => isCaseSolved(c, progress)).length
  return (
    <div className="py-10">
      <h1 className="text-3xl font-semibold">Real attacks</h1>
      <p className="mt-3 max-w-[62ch] leading-relaxed text-ash">
        What happened, what it cost and what would have helped. The levels are fiction, these cases are not. Do not rank them by
        cost: some figures show the loss of one company, others the loss of a whole economy.
      </p>
      <p className="mt-4 font-mono text-sm">
        <span className={solvedCount ? 'text-done' : 'text-ash'}>{solvedCount} of {cases.length} solved.</span>{' '}
        <span className="text-ash">Each case starts with a short quiz.</span>
      </p>
      <ul className="mt-10 space-y-4">
        {cases.map((c) => {
          const solved = isCaseSolved(c, progress)
          return (
          <li key={c.id}>
            <a href={`#/cases/${c.id}`} className={`group grid gap-5 border p-5 md:grid-cols-[3fr_2fr] md:gap-10 ${solved ? 'border-done bg-done/10 hover:border-bone' : 'border-edge bg-panel hover:border-signal'}`}>
              <div>
                <p className="font-mono text-xs text-ash">{c.year}, {c.sector}</p>
                <h2 className="mt-1 text-xl font-semibold group-hover:underline group-hover:decoration-signal group-hover:underline-offset-4">{c.name}</h2>
                <p className="mt-2 leading-relaxed">{solved ? c.summary : c.briefing}</p>
                {solved && <p className="mt-3 font-mono text-sm text-done">✓ Solved, {casePoints(c, progress)}/{c.quiz.length * QUIZ_POINTS} pts</p>}
              </div>
              {solved ? <dl className="space-y-3 text-[15px] md:border-l md:border-line md:pl-6">
                <div><dt className="font-mono text-xs text-ash">Attack</dt><dd>{c.attackType}</dd></div>
                <div><dt className="font-mono text-xs text-ash">Damage</dt><dd>{c.headlineCost.amount} <span className="text-ash">({c.headlineCost.meaning})</span></dd></div>
                <div><dt className="font-mono text-xs text-ash">Ransom</dt><dd>{RANSOM_LABEL[c.ransom.status]}</dd></div>
              </dl> : (
                <p className="self-center font-mono text-sm md:border-l md:border-line md:pl-6">
                  {progress.answers[c.id] ? 'Continue the quiz' : 'Start the quiz'} <span className="text-signal">→</span>
                  <span className="mt-1 block text-xs text-ash">{c.quiz.length} questions, up to {c.quiz.length * QUIZ_POINTS} pts</span>
                </p>
              )}
            </a>
          </li>
          )
        })}
      </ul>
    </div>
  )
}
