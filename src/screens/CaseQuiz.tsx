import { useEffect, useRef, type ReactNode } from 'react'
import { answerQuiz, type Progress } from '../engine/progress'
import { QUIZ_POINTS } from '../engine/scoring'
import type { AttackCase, QuizQuestion } from '../engine/types'
import { Feedback } from '../ui/kit'
import { Rich } from '../ui/Rich'

interface Props {
  attack: AttackCase
  progress: Progress
  setProgress: (change: (p: Progress) => Progress) => void
  refs: (sources: string[]) => ReactNode
}

/** Shows answered questions with their explanation, then the next open one. */
export function CaseQuiz({ attack, progress, setProgress, refs }: Props) {
  const answers = progress.answers[attack.id] ?? {}
  const open = attack.quiz.findIndex((q) => answers[q.id] === undefined)
  const shown = open === -1 ? attack.quiz : attack.quiz.slice(0, open + 1)

  // The clicked button disappears, so move the keyboard focus to its explanation.
  const latest = useRef<HTMLDivElement>(null)
  const answered = open === -1 ? attack.quiz.length : open
  const before = useRef(answered)
  useEffect(() => {
    if (answered > before.current) latest.current?.focus({ preventScroll: true })
    before.current = answered
  }, [answered])

  return (
    <ol className="space-y-10">
      {shown.map((question, i) => (
        <li key={question.id} className="max-w-3xl">
          <p className="font-mono text-xs text-ash">Question {i + 1} of {attack.quiz.length}</p>
          <h3 className="mt-2 max-w-[60ch] font-sans text-[17px] leading-relaxed font-medium">{question.prompt}</h3>
          <div ref={i === answered - 1 ? latest : undefined} tabIndex={-1} className="mt-4 outline-none">
            <Options
              question={question} chosen={answers[question.id]}
              onChoose={(id) => setProgress((p) => answerQuiz(p, attack.id, question.id, id))}
            />
            {answers[question.id] !== undefined && <Explanation question={question} chosen={answers[question.id]} refs={refs} />}
          </div>
        </li>
      ))}
    </ol>
  )
}

function Options({ question, chosen, onChoose }: { question: QuizQuestion; chosen: string | undefined; onChoose: (id: string) => void }) {
  const look = (o: QuizQuestion['options'][number]) => {
    if (chosen === undefined) return 'border-edge hover:border-bone'
    if (o.correct) return 'border-done bg-done/10'
    return o.id === chosen ? 'border-signal' : 'border-line text-ash'
  }
  return (
    <div className="space-y-2">
      {question.options.map((o) => (
        <button
          key={o.id} type="button" disabled={chosen !== undefined} onClick={() => onChoose(o.id)}
          className={`block min-h-12 w-full border bg-panel px-4 py-3 text-left leading-snug ${look(o)}`}
        >
          {chosen !== undefined && o.correct && <span className="mr-2 font-mono text-done">✓<span className="sr-only"> Correct answer: </span></span>}
          {chosen === o.id && !o.correct && <span className="mr-2 font-mono text-signal">✕<span className="sr-only"> Your answer: </span></span>}
          {o.text}
        </button>
      ))}
    </div>
  )
}

function Explanation({ question, chosen, refs }: { question: QuizQuestion; chosen: string | undefined; refs: Props['refs'] }) {
  const right = question.options.some((o) => o.correct && o.id === chosen)
  return (
    <div className="mt-3">
      <Feedback mark={right ? 'good' : 'bad'} label={right ? `Correct, +${QUIZ_POINTS} pts` : 'Not quite'}>
        {question.explain.reported && <span className="mr-2 border border-edge px-1.5 py-0.5 font-mono text-xs">Unconfirmed</span>}
        <Rich text={question.explain.text} /> {refs(question.explain.sources)}
      </Feedback>
    </div>
  )
}
