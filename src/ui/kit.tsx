import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function Button({
  tone = 'quiet', className = '', ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'primary' | 'quiet' }) {
  const look =
    tone === 'primary'
      ? 'bg-signal text-ink font-semibold enabled:hover:bg-bone disabled:bg-raised disabled:text-ash'
      : 'border border-edge text-bone enabled:hover:border-bone disabled:text-ash disabled:border-line'
  return <button type="button" className={`min-h-11 px-4 py-2 font-mono text-sm ${look} ${className}`} {...props} />
}

export function Panel({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="border border-line bg-panel">
      <header className="flex items-center justify-between gap-3 border-b border-line px-3 py-2 font-mono text-xs text-ash">
        <span className="min-w-0 truncate">{title}</span>
        {aside}
      </header>
      {children}
    </section>
  )
}

export function Lines({ lines, log = false }: { lines: string[]; log?: boolean }) {
  return (
    <div className="overflow-x-auto p-3 font-mono text-[13px] leading-6">
      {lines.map((line, i) => (
        <div key={i} className={`whitespace-pre-wrap break-words ${log ? 'log-line' : ''}`}>{line || '\u00a0'}</div>
      ))}
    </div>
  )
}

export type Mark = 'good' | 'mixed' | 'bad'
const MARKS: Record<Mark, { symbol: string; border: string }> = {
  good: { symbol: '✓', border: 'border-done' },
  mixed: { symbol: '~', border: 'border-edge' },
  bad: { symbol: '✕', border: 'border-signal' },
}

/** Result message. Always symbol plus words, never colour alone. */
export function Feedback({ mark, label, children }: { mark: Mark; label: string; children: ReactNode }) {
  const { symbol, border } = MARKS[mark]
  return (
    <div className={`border-l-2 bg-raised px-4 py-3 text-[15px] leading-relaxed ${border}`}>
      <strong className="font-mono text-sm">
        <span aria-hidden="true" className={mark === 'bad' ? 'text-signal' : mark === 'good' ? 'text-done' : ''}>{symbol} </span>
        {label}
      </strong>
      <div className="mt-1">{children}</div>
    </div>
  )
}

export function Bar({ value, max, label }: { value: number; max: number; label: string }) {
  return <progress className={`bar h-1.5 w-full ${max > 0 && value >= max ? 'bar-done' : ''}`} value={value} max={Math.max(1, max)} aria-label={label} />
}
