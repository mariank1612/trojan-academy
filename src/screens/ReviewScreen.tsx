import { useState } from 'react'
import { cases } from '../content/cases'
import { levels } from '../content/levels'
import { answerReview, dueReviews, today, totalPoints, type Progress } from '../engine/progress'
import { REVIEW_POINTS, standingFor } from '../engine/scoring'
import { Button, Feedback } from '../ui/kit'
import { RankUp } from '../ui/RankBadge'
import { Rich } from '../ui/Rich'

const ROUND = 5

export function ReviewScreen({ progress, setProgress }: { progress: Progress; setProgress: (change: (p: Progress) => Progress) => void }) {
  // The round is fixed at the start. Answers change what is due, but not what is asked now.
  const [round, setRound] = useState(() => dueReviews(progress, levels, today()).slice(0, ROUND))
  const [index, setIndex] = useState(0)
  const [chosen, setChosen] = useState<string>()
  const [right, setRight] = useState(0)
  const [pointsBefore, setPointsBefore] = useState(() => totalPoints(progress, cases))

  const current = round[index]
  if (!current) {
    const more = dueReviews(progress, levels, today()).length
    const points = totalPoints(progress, cases)
    return (
      <article className="max-w-3xl space-y-6 py-10">
        <h1 className="text-3xl font-semibold">{round.length ? 'Round finished' : 'Nothing to review'}</h1>
        <p className="leading-relaxed text-ash">
          {round.length
            ? <><span className="font-mono text-done">✓ {right} of {round.length} right{points > pointsBefore && `, +${points - pointsBefore} pts`}.</span> Questions you got wrong come back tomorrow. The others wait longer each time.</>
            : 'Questions come from levels you have finished. Come back later, or finish another level.'}
        </p>
        <RankUp before={standingFor(pointsBefore)} after={standingFor(points)} />
        <div className="flex flex-wrap gap-3">
          {more > 0 && (
            <Button tone="primary" onClick={() => { setRound(dueReviews(progress, levels, today()).slice(0, ROUND)); setIndex(0); setRight(0); setPointsBefore(points) }}>
              Next round
            </Button>
          )}
          <a href="#/" className="inline-flex min-h-11 items-center border border-edge px-4 font-mono text-sm hover:border-bone">Back to path</a>
        </div>
      </article>
    )
  }

  const { question, level } = current
  const correct = question.options.find((o) => o.correct)?.id
  const firstWin = !progress.reviews[current.id]?.won
  function choose(id: string) {
    if (!current) return
    const ok = id === correct
    setChosen(id)
    if (ok) setRight(right + 1)
    setProgress((p) => answerReview(p, current.id, ok, today()))
  }

  return (
    <article className="max-w-3xl py-10">
      <p className="font-mono text-xs text-ash">Review {index + 1} of {round.length}, from {level.id} {level.title}</p>
      <h1 className="mt-4 font-sans text-xl leading-relaxed font-medium">{question.prompt}</h1>
      <p className="mt-2 text-sm text-ash">The first correct answer to a question earns {REVIEW_POINTS} points. Wrong answers cost nothing.</p>
      <div className="mt-6 space-y-2">
        {question.options.map((o) => {
          const look = chosen === undefined ? 'border-edge hover:border-bone' : o.correct ? 'border-done bg-done/10' : o.id === chosen ? 'border-signal' : 'border-line text-ash'
          return (
            <button
              key={o.id} type="button" disabled={chosen !== undefined} onClick={() => choose(o.id)}
              className={`block min-h-12 w-full border bg-panel px-4 py-3 text-left leading-snug ${look}`}
            >
              {chosen !== undefined && o.correct && <span className="mr-2 font-mono text-done">✓</span>}
              {chosen === o.id && !o.correct && <span className="mr-2 font-mono text-signal">✕</span>}
              {o.text}
            </button>
          )
        })}
      </div>
      <div aria-live="polite" className="mt-4 space-y-6">
        {chosen !== undefined && (
          <>
            <Feedback mark={chosen === correct ? 'good' : 'bad'} label={chosen === correct ? 'Correct' : firstWin ? 'Not quite' : 'Not this time'}><Rich text={question.explain} /></Feedback>
            <Button tone="primary" className="px-6" onClick={() => { setChosen(undefined); setIndex(index + 1) }}>Continue</Button>
          </>
        )}
      </div>
    </article>
  )
}
