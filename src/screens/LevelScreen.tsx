import { useEffect, useRef, useState } from 'react'
import { cases } from '../content/cases'
import { glossary } from '../content/glossary'
import { levels } from '../content/levels'
import { sources } from '../content/sources'
import {
  finishLevel, hintsUsed, isUnlocked, newRun, runScore, totalPoints, unlockTerms, updateRun, type Progress, type Run,
} from '../engine/progress'
import { HINT_COST, MAX_SCORE, standingFor } from '../engine/scoring'
import { termsIn } from '../engine/text'
import { PHASES, type Level } from '../engine/types'
import { Button } from '../ui/kit'
import { RankUp } from '../ui/RankBadge'
import { Blocks, Rich } from '../ui/Rich'
import { downloadSave } from '../ui/storage'
import { StepBody } from './StepBody'

interface Props {
  level: Level
  progress: Progress
  setProgress: (change: (p: Progress) => Progress) => void
}

export function LevelScreen({ level, progress, setProgress }: Props) {
  const [result, setResult] = useState<{ score: number; previous: number | undefined; pointsBefore: number }>()
  const heading = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)

  const run = progress.runs[level.id] ?? newRun()
  const step = level.steps[run.step] ?? level.steps[0]
  const change = (edit: (r: Run) => Run) => setProgress((p) => updateRun(p, level.id, edit))

  useEffect(() => {
    if (step) setProgress((p) => unlockTerms(p, termsIn(step)))
  }, [step, setProgress])

  // Move screen readers and the view to the new step, but leave the first page load alone.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [run.step, result])

  if (result) return <Result level={level} progress={progress} {...result} onReplay={() => setResult(undefined)} />
  if (!step) return null

  const solved = step.type === 'text' || run.solved.includes(step.id)
  const isLast = run.step === level.steps.length - 1
  const shownHints = run.hints[step.id] ?? 0
  const hints = step.hints ?? []

  const solve = () => change((r) => (r.solved.includes(step.id) ? r : { ...r, solved: [...r.solved, step.id] }))
  const mistake = (count = 1) =>
    change((r) => (r.solved.includes(step.id) ? r : { ...r, mistakes: r.mistakes + count }))

  function next() {
    if (!step) return
    const markDone = (r: Run): Run => ({
      ...r,
      solved: r.solved.includes(step.id) ? r.solved : [...r.solved, step.id],
      step: isLast ? r.step : r.step + 1,
    })
    if (isLast) setResult({ score: runScore(run), previous: progress.best[level.id], pointsBefore: totalPoints(progress, cases) })
    setProgress((p) => {
      const updated = updateRun(p, level.id, markDone)
      return isLast ? finishLevel(updated, level.id) : updated
    })
  }

  return (
    <article className="py-6">
      <div className="flex items-baseline justify-between gap-4 font-mono text-xs text-ash">
        <p>{level.boss && <span className="text-signal">BOSS </span>}{level.id} {level.title}</p>
        <p className="shrink-0" title="Points you would get now">{runScore(run)} pts</p>
      </div>
      <ol className="mt-3 grid grid-cols-[repeat(5,auto)] gap-1 sm:grid-cols-5" aria-label="Phases">
        {PHASES.map((phase) => {
          const steps = level.steps.filter((s) => s.phase === phase)
          const done = steps.every((s) => run.solved.includes(s.id))
          const current = phase === step.phase
          return (
            <li
              key={phase} aria-current={current ? 'step' : undefined}
              className={`border-t-2 pt-1 font-mono text-[11px] sm:text-xs ${current ? 'border-signal text-bone' : done ? 'border-done text-done' : 'border-line text-ash'}`}
            >
              {phase}
            </li>
          )
        })}
      </ol>

      <div key={step.id} className="step-in mt-10 max-w-3xl">
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none sm:text-3xl">{step.title}</h1>
        <div className="mt-6 space-y-8">
          {step.intro && <Blocks blocks={step.intro} />}
          <StepBody step={step} solved={solved} onSolve={solve} onMistake={mistake} />
          {hints.length > 0 && (!solved || shownHints > 0) && (
            <div className="space-y-3 border-t border-line pt-5" aria-live="polite">
              {hints.slice(0, shownHints).map((hint, i) => (
                <p key={hint} className="max-w-[65ch] text-[15px] leading-relaxed text-ash">
                  <span className="font-mono text-bone">Hint {i + 1}. </span><Rich text={hint} />
                </p>
              ))}
              {!solved && shownHints < hints.length && (
                <Button onClick={() => change((r) => ({ ...r, hints: { ...r.hints, [step.id]: (r.hints[step.id] ?? 0) + 1 } }))}>
                  Show hint (-{HINT_COST} pts)
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-10 flex items-center gap-3">
        <Button tone="primary" className="px-6" disabled={!solved} onClick={next}>{isLast ? 'Finish level' : 'Continue'}</Button>
        {run.step > 0 && <Button onClick={() => change((r) => ({ ...r, step: r.step - 1 }))}>Back</Button>}
        <span className="ml-auto font-mono text-xs text-ash">{run.step + 1}/{level.steps.length}</span>
      </div>
      {hintsUsed(run) + run.mistakes > 0 && (
        <p className="mt-4 font-mono text-xs text-ash">Hints used: {hintsUsed(run)}. Mistakes: {run.mistakes}.</p>
      )}
    </article>
  )
}

function Result({ level, progress, score, previous, pointsBefore, onReplay }: {
  level: Level; progress: Progress; score: number; previous: number | undefined; pointsBefore: number; onReplay: () => void
}) {
  const following = levels.find((l) => progress.best[l.id] === undefined && isUnlocked(l, progress))
  const points = totalPoints(progress, cases)
  const cards = glossary.filter((t) => level.steps.some((s) => termsIn(s).includes(t.id)))
  return (
    <article className="grid gap-10 py-10 md:grid-cols-[2fr_3fr]">
      <div>
        <p className="font-mono text-sm text-ash">{level.id} {level.title}</p>
        <h1 className="glitch mt-2 text-6xl font-semibold text-done">{score}<span className="text-2xl text-ash">/{MAX_SCORE}</span></h1>
        <p className="mt-4 font-mono text-sm text-done">
          {score === MAX_SCORE ? '★ Perfect run' : level.boss ? '✓ Boss beaten' : '✓ Level finished'}{points > pointsBefore && `, +${points - pointsBefore} pts`}
        </p>
        <p className="mt-2 text-ash">
          {previous === undefined ? 'Your first result here.' : score > previous ? `Better than your old best of ${previous}.` : `Your best stays at ${previous}.`}
        </p>
        <div className="mt-6"><RankUp before={standingFor(pointsBefore)} after={standingFor(points)} /></div>
        <div className="mt-8 flex flex-col items-start gap-3">
          {following && (
            <a href={`#/level/${following.id}`} className="inline-flex min-h-12 items-center bg-signal px-5 font-mono text-sm font-semibold text-ink hover:bg-bone">
              Next: {following.id} {following.title}
            </a>
          )}
          <a href="#/" className="inline-flex min-h-11 items-center border border-edge px-4 font-mono text-sm hover:border-bone">Back to path</a>
          <Button onClick={onReplay}>Play again</Button>
          <Button onClick={() => downloadSave(progress)}>Save progress to file</Button>
        </div>
      </div>
      <div className="space-y-8">
        <section>
          <h2 className="mb-4 text-lg font-semibold">What to remember</h2>
          <Blocks blocks={[{ kind: 'list', items: level.takeaways }]} />
        </section>
        <section>
          <h2 className="text-lg font-semibold">Cards in this level</h2>
          <p className="mt-3 leading-relaxed text-ash">{cards.map((c) => c.name).join(', ')}</p>
        </section>
        <LinkList title="Sources" links={sources.filter((s) => level.sources.includes(s.id))} />
        <LinkList title="Practise further" links={level.practice} />
      </div>
    </article>
  )
}

function LinkList({ title, links }: { title: string; links: { label: string; url: string }[] }) {
  return (
    <section>
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul className="mt-2">
        {links.map((link) => (
          <li key={link.url}>
            <a href={link.url} target="_blank" rel="noopener noreferrer" className="inline-block py-2 text-[15px] underline decoration-edge underline-offset-4 hover:decoration-signal">
              {link.label} ↗
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
