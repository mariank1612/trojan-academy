import type { Step } from './types'

export type Inline =
  | { kind: 'text'; text: string }
  | { kind: 'code'; text: string }
  | { kind: 'term'; termId: string; text: string }

const MARKER = /`([^`]+)`|\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g

export function parseInline(source: string): Inline[] {
  const parts: Inline[] = []
  let position = 0
  for (const match of source.matchAll(MARKER)) {
    if (match.index > position) parts.push({ kind: 'text', text: source.slice(position, match.index) })
    const [whole, code, termId, label] = match
    if (code !== undefined) parts.push({ kind: 'code', text: code })
    else if (termId !== undefined && label !== undefined) parts.push({ kind: 'term', termId, text: label })
    position = match.index + whole.length
  }
  if (position < source.length) parts.push({ kind: 'text', text: source.slice(position) })
  return parts
}

/** Glossary terms a step introduces, read from its own text so the two can never disagree. */
export function termsInStep(step: Step): string[] {
  const text = JSON.stringify(step)
  return [...new Set([...text.matchAll(/\[\[([a-z0-9-]+)\|/g)].flatMap((m) => (m[1] ? [m[1]] : [])))]
}
