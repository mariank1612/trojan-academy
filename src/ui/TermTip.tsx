import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { glossary } from '../content/glossary'

interface Tip {
  termId: string
  anchor: HTMLElement
}
interface TipControl {
  show: (tip: Tip) => void
  hideSoon: () => void
}

const TipContext = createContext<TipControl>({ show: () => {}, hideSoon: () => {} })
const TIP_ID = 'term-tip'
const GAP = 6
const EDGE = 12

/** Holds the one definition box that all glossary terms share. */
export function TermTipProvider({ children }: { children: ReactNode }) {
  const [tip, setTip] = useState<Tip>()
  const box = useRef<HTMLDivElement>(null)
  const timer = useRef<number>(undefined)

  const show = useCallback((next: Tip) => {
    clearTimeout(timer.current)
    setTip(next)
  }, [])
  // The short delay lets the pointer travel from the word into the box.
  const hideSoon = useCallback(() => {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setTip(undefined), 150)
  }, [])

  // Place the box next to the word, inside the screen, above it if there is no room below.
  const place = useCallback(() => {
    if (!tip || !box.current) return
    const lines = tip.anchor.getClientRects()
    const first = lines[0]
    const last = lines[lines.length - 1]
    if (!first || !last) return
    const { offsetWidth: width, offsetHeight: height } = box.current
    const below = last.bottom + GAP
    const top = below + height > innerHeight - EDGE ? Math.max(EDGE, first.top - GAP - height) : below
    const left = Math.max(EDGE, Math.min(last.left, document.documentElement.clientWidth - width - EDGE))
    box.current.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`
  }, [tip])
  useLayoutEffect(place, [place])

  useEffect(() => {
    if (!tip) return
    const close = () => setTip(undefined)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    const onPress = (e: PointerEvent) => {
      const target = e.target as Node
      if (!box.current?.contains(target) && !tip.anchor.contains(target)) close()
    }
    // Scrolling moves the box along with its word, until the word leaves the screen.
    const onScroll = () => {
      const { top, bottom } = tip.anchor.getBoundingClientRect()
      if (bottom < 0 || top > innerHeight) close()
      else place()
    }
    addEventListener('keydown', onKey)
    addEventListener('pointerdown', onPress)
    addEventListener('scroll', onScroll, true)
    addEventListener('resize', close)
    addEventListener('hashchange', close)
    return () => {
      removeEventListener('keydown', onKey)
      removeEventListener('pointerdown', onPress)
      removeEventListener('scroll', onScroll, true)
      removeEventListener('resize', close)
      removeEventListener('hashchange', close)
    }
  }, [tip, place])

  const term = glossary.find((t) => t.id === tip?.termId)
  return (
    <TipContext value={{ show, hideSoon }}>
      {children}
      {term && (
        <div
          ref={box} id={TIP_ID} role="tooltip"
          onPointerEnter={() => clearTimeout(timer.current)} onPointerLeave={(e) => e.pointerType === 'mouse' && hideSoon()}
          className="fixed top-0 left-0 z-40 w-max max-w-[min(22rem,calc(100vw-1.5rem))] border border-edge bg-raised px-4 py-3 text-[15px] leading-relaxed shadow-lg shadow-black/60"
        >
          <strong className="block font-mono text-sm">{term.name}</strong>
          {term.text}
        </div>
      )}
    </TipContext>
  )
}

/** A glossary word. Hover, keyboard focus or a tap shows its definition. */
export function TermWord({ termId, text }: { termId: string; text: string }) {
  const { show, hideSoon } = useContext(TipContext)
  return (
    <button
      type="button" aria-describedby={TIP_ID}
      onPointerEnter={(e) => e.pointerType === 'mouse' && show({ termId, anchor: e.currentTarget })}
      onPointerLeave={(e) => e.pointerType === 'mouse' && hideSoon()}
      onFocus={(e) => show({ termId, anchor: e.currentTarget })}
      onBlur={hideSoon}
      onClick={(e) => show({ termId, anchor: e.currentTarget })}
      className="inline cursor-help text-left leading-[inherit] font-medium underline decoration-signal decoration-2 underline-offset-4 hover:text-signal"
    >
      {text}
    </button>
  )
}
