import { useEffect, useState } from 'react'
import { glossary } from '../content/glossary'
import { levels } from '../content/levels'
import { emptyProgress, readProgress, type Progress } from '../engine/progress'

const PROGRESS_KEY = 'trojan-academy/progress'
const EFFECTS_KEY = 'trojan-academy/effects'

// Storage can be missing or full, for example in private windows. The game then runs without saving.
function load(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function save(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export const parseSave = (text: string): Progress | undefined =>
  readProgress(text, levels, glossary.map((t) => t.id))

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(() => parseSave(load(PROGRESS_KEY) ?? '') ?? emptyProgress())
  const [saved, setSaved] = useState(true)
  useEffect(() => setSaved(save(PROGRESS_KEY, JSON.stringify(progress))), [progress])
  return { progress, setProgress, saved }
}

export type EffectsChoice = 'system' | 'on' | 'off'

export function useEffects() {
  const [choice, setChoice] = useState<EffectsChoice>(() => {
    const stored = load(EFFECTS_KEY)
    return stored === 'on' || stored === 'off' ? stored : 'system'
  })
  useEffect(() => {
    save(EFFECTS_KEY, choice)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => {
      const on = choice === 'system' ? !reduced.matches : choice === 'on'
      document.documentElement.dataset.effects = on ? 'on' : 'off'
    }
    apply()
    reduced.addEventListener('change', apply)
    return () => reduced.removeEventListener('change', apply)
  }, [choice])
  return { choice, setChoice }
}

export function useHashRoute(): string {
  const [route, setRoute] = useState(() => location.hash.slice(2))
  useEffect(() => {
    const update = () => {
      setRoute(location.hash.slice(2))
      scrollTo(0, 0)
    }
    addEventListener('hashchange', update)
    return () => removeEventListener('hashchange', update)
  }, [])
  return route
}
