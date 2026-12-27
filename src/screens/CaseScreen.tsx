import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cases } from '../content/cases'
import { levels } from '../content/levels'
import { casePoints, isCaseSolved, isUnlocked, totalPoints, unlockTerms, type Progress } from '../engine/progress'
import { QUIZ_POINTS, standingFor } from '../engine/scoring'
import { termsIn } from '../engine/text'
import type { AttackCase, Claim } from '../engine/types'
import { Button } from '../ui/kit'
import { RankUp } from '../ui/RankBadge'
import { Rich } from '../ui/Rich'
import { CaseQuiz } from './CaseQuiz'
import { RANSOM_LABEL } from './CasesScreen'

interface Props {
  attack: AttackCase
  progress: Progress
  setProgress: (change: (p: Progress) => Progress) => void
}

export function CaseScreen({ attack, progress, setProgress }: Props) {
  const solved = isCaseSolved(attack, progress)
  // The last explanation stays readable until the player opens the file.
  const [open, setOpen] = useState(solved)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (open) setProgress((p) => unlockTerms(p, termsIn(attack)))
  }, [open, attack, setProgress])

  const earned = casePoints(attack, progress)
  const points = totalPoints(progress, cases)
  function reveal() {
    setOpen(true)
    scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }

  const refs = (ids: string[]) => <SourceRefs ids={ids} attack={attack} />
  const claims = (items: Claim[]) => (
    <ul className="space-y-4">
      {items.map((claim) => (
        <li key={claim.text} className="max-w-[65ch] leading-relaxed">
          {claim.reported && <span className="mr-2 border border-edge px-1.5 py-0.5 font-mono text-xs">Unconfirmed</span>}
          <Rich text={claim.text} /> {refs(claim.sources)}
        </li>
      ))}
    </ul>
  )

  return (
    <article className="py-6">
      <a href="#/cases" className="inline-flex min-h-11 items-center font-mono text-sm text-ash hover:text-bone">← All cases</a>
      <header className="mt-4 max-w-3xl">
        <p className="font-mono text-sm text-ash">{attack.year}, {attack.sector}</p>
        <h1 ref={heading} tabIndex={-1} className="mt-2 text-3xl font-semibold outline-none sm:text-5xl">{attack.name}</h1>
        <p className="mt-5 max-w-[50ch] text-lg leading-relaxed text-ash">{open ? attack.summary : attack.briefing}</p>
      </header>

      {!open && (
        <section className="mt-10 border-t border-line pt-8">
          <h2 className="text-lg font-semibold">Your call first</h2>
          <p className="mt-2 mb-8 max-w-[60ch] text-ash">
            Answer {attack.quiz.length} questions to open the case file. You answer each one once, and a correct answer earns {QUIZ_POINTS} points.
          </p>
          <CaseQuiz attack={attack} progress={progress} setProgress={setProgress} refs={refs} />
          {solved && (
            <div className="mt-10 max-w-3xl space-y-6 border-t border-line pt-8" aria-live="polite">
              <p className="font-mono text-xl font-semibold">
                <span className="text-done">✓ Quiz done.</span> {earned} of {attack.quiz.length * QUIZ_POINTS} pts
              </p>
              <RankUp before={standingFor(points - earned)} after={standingFor(points)} />
              <Button tone="primary" className="min-h-12 px-6" onClick={reveal}>Open the case file</Button>
            </div>
          )}
        </section>
      )}

      {open && <div className="mt-10">
        <details className="mb-10 border border-done bg-done/10">
          <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-4 px-4 font-mono text-sm">
            <span><span className="text-done">✓ Case solved.</span> {earned} of {attack.quiz.length * QUIZ_POINTS} pts</span>
            <span className="text-ash underline underline-offset-4">Your answers</span>
          </summary>
          <div className="border-t border-line bg-ink p-4"><CaseQuiz attack={attack} progress={progress} setProgress={setProgress} refs={refs} /></div>
        </details>
        <Section title="What happened">
          <ol className="space-y-4 border-l border-line pl-5">
            {attack.timeline.map((event) => (
              <li key={event.date} className="max-w-[62ch]">
                <p className="font-mono text-sm font-semibold">{event.date}</p>
                <p className="mt-1 leading-relaxed">{event.text} {refs(event.sources)}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section title="Type of attack" lead={attack.attackType}>{claims(attack.attack)}</Section>

        <Section title="Damage">
          <dl className="divide-y divide-line">
            {attack.damage.map((d) => (
              <div key={d.amount} className="py-4 first:pt-0">
                <dt className="font-mono text-xl font-semibold">{d.amount}</dt>
                <dd className="mt-1 max-w-[62ch] leading-relaxed">
                  {d.meaning} {refs(d.sources)}
                  <span className="mt-1 block text-sm text-ash">{d.origin}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title="Ransom" lead={RANSOM_LABEL[attack.ransom.status]}>{claims(attack.ransom.claims)}</Section>

        <Section title="What they did">{claims(attack.response)}</Section>

        <Section title="What would have helped most" note="Our judgement in hindsight, not a proven fact. The linked guidance is general and not about this case, unless it says so.">
          <ol className="space-y-5">
            {attack.better.map((b) => (
              <li key={b.title} className="max-w-[65ch]">
                <h3 className="font-semibold">{b.title}</h3>
                <p className="mt-1 leading-relaxed"><Rich text={b.text} /> {refs(b.sources)}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section title="Remember">
          <p className="max-w-[50ch] border-l-2 border-signal pl-4 text-lg leading-relaxed">{attack.lesson}</p>
          <ul className="mt-5">
            {attack.levels.map(({ id, why }) => {
              const level = levels.find((l) => l.id === id)
              if (!level) return null
              const label = `${level.id} ${level.title}`
              return (
                <li key={id} className="flex min-h-11 flex-wrap items-center gap-x-2 text-[15px] text-ash">
                  <span>{why}:</span>
                  {isUnlocked(level, progress)
                    ? <a href={`#/level/${id}`} className="py-2 text-bone underline decoration-signal underline-offset-4">{label}</a>
                    : <span>{label} (locked)</span>}
                </li>
              )
            })}
          </ul>
        </Section>

        <Section title="Sources">
          <ol className="space-y-1 text-[15px]">
            {attack.sources.map((s, i) => (
              <li key={s.id} className="grid grid-cols-[2rem_1fr]">
                <span className="py-2 font-mono text-ash">{i + 1}</span>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="py-2 underline decoration-edge underline-offset-4 hover:decoration-signal">{s.label} ↗</a>
              </li>
            ))}
          </ol>
        </Section>
      </div>}
    </article>
  )
}

function Section({ title, lead, note, children }: { title: string; lead?: string; note?: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-line py-8 md:grid-cols-[13rem_1fr]">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div>
        {lead && <p className="mb-4 font-mono text-xl font-semibold">{lead}</p>}
        {note && <p className="mb-5 max-w-[62ch] text-sm text-ash">{note}</p>}
        {children}
      </div>
    </section>
  )
}

/** Small numbered links to the sources behind a statement. */
function SourceRefs({ ids, attack }: { ids: string[]; attack: AttackCase }) {
  return (
    <span className="font-mono text-xs whitespace-nowrap text-ash">
      {ids.map((id) => {
        const index = attack.sources.findIndex((s) => s.id === id)
        const source = attack.sources[index]
        if (!source) return null
        return (
          <a key={id} href={source.url} target="_blank" rel="noopener noreferrer" aria-label={`Source ${index + 1}: ${source.label}`} title={source.label} className="px-1 py-1 hover:text-bone hover:underline">
            [{index + 1}]
          </a>
        )
      })}
    </span>
  )
}
