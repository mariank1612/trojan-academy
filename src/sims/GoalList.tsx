import { Rich } from '../ui/Rich'

export function GoalList({ goals, done }: { goals: { id: string; text: string }[]; done: number }) {
  return (
    <ol className="space-y-1 text-[15px]" aria-label="Goals">
      {goals.map((goal, i) => (
        <li key={goal.id} aria-current={i === done ? 'step' : undefined} className={`grid grid-cols-[1.75rem_1fr] py-1 ${i === done ? 'font-medium' : 'text-ash'}`}>
          <span className={`font-mono ${i === done ? 'text-signal' : i < done ? 'text-done' : ''}`}>{i < done ? '✓' : i + 1}</span>
          <span><Rich text={goal.text} />{i < done && <span className="sr-only"> (done)</span>}</span>
        </li>
      ))}
    </ol>
  )
}
