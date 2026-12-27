import { createContext, useContext } from 'react'
import { parseInline } from '../engine/text'
import type { Block } from '../engine/types'
import { Lines, Panel } from './kit'

/** Opens the definition of a glossary term. Provided by App. */
export const OpenTerm = createContext<(termId: string) => void>(() => {})

export function Rich({ text }: { text: string }) {
  const openTerm = useContext(OpenTerm)
  return parseInline(text).map((part, i) => {
    if (part.kind === 'code')
      return <code key={i} className="bg-raised px-1 font-mono text-[0.9em] break-words">{part.text}</code>
    if (part.kind === 'term')
      return (
        <button
          key={i} type="button" onClick={() => openTerm(part.termId)}
          className="inline text-left leading-[inherit] font-medium underline decoration-signal decoration-2 underline-offset-4 hover:text-signal"
        >
          {part.text}
        </button>
      )
    return part.text
  })
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-5">
      {blocks.map((block, i) => {
        switch (block.kind) {
          case 'p':
            return <p key={i} className="max-w-[65ch] text-[17px] leading-relaxed"><Rich text={block.text} /></p>
          case 'list':
            return (
              <ul key={i} className="max-w-[65ch] space-y-2 text-[17px] leading-relaxed">
                {block.items.map((item) => (
                  <li key={item} className="grid grid-cols-[1.25rem_1fr]">
                    <span aria-hidden="true" className="font-mono text-signal">-</span>
                    <span><Rich text={item} /></span>
                  </li>
                ))}
              </ul>
            )
          case 'note':
            return (
              <p key={i} className="max-w-[65ch] border-l-2 border-signal pl-4 text-[15px] leading-relaxed text-ash">
                <Rich text={block.text} />
              </p>
            )
          case 'facts':
            return (
              <Panel key={i} title={block.title}>
                <dl className="divide-y divide-line px-3 font-mono text-[13px] leading-6">
                  {block.rows.map((row) => (
                    <div key={row.label} className="py-2 sm:grid sm:grid-cols-2 sm:gap-6">
                      <dt className="text-ash">{row.label}</dt><dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </Panel>
            )
          case 'code':
          case 'log':
            return <Panel key={i} title={block.title}><Lines lines={block.lines} log={block.kind === 'log'} /></Panel>
        }
      })}
    </div>
  )
}
