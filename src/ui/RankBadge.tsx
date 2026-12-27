import type { RankTier, Standing } from '../engine/scoring'

/** Light, mid and dark facet per tier. */
const METAL: Record<RankTier, [string, string, string]> = {
  Bronze: ['#e0a06c', '#b87443', '#7d4a28'],
  Silver: ['#eceff2', '#aeb5bd', '#70777f'],
  Gold: ['#ffdf80', '#dfae35', '#94701a'],
  Platinum: ['#d5f3f1', '#8cc7c5', '#4b8583'],
  Diamond: ['#cfe3ff', '#7fb0f5', '#416fb5'],
  Obsidian: ['#c3b2ff', '#8069d6', '#493a86'],
  Sovereign: ['#ff8a7f', '#f0443a', '#98221b'],
}
const CORNERS: Record<Exclude<RankTier, 'Sovereign'>, number> = {
  Bronze: 3, Silver: 4, Gold: 5, Platinum: 6, Diamond: 8, Obsidian: 10,
}

const CENTER = 32
const point = (turn: number, radius: number): string => {
  const angle = turn * 2 * Math.PI - Math.PI / 2
  return `${(CENTER + radius * Math.cos(angle)).toFixed(2)},${(CENTER + radius * Math.sin(angle)).toFixed(2)}`
}

/** A cut stone that gains facets with every tier. The top tier is a crown. */
function Emblem({ tier }: { tier: RankTier }) {
  const [light, mid, dark] = METAL[tier]
  if (tier === 'Sovereign')
    return (
      <>
        <path d="M15 24 L24 32 L32 16 L40 32 L49 24 L45 42 H19 Z" fill={mid} />
        <path d="M32 16 L40 32 L49 24 L45 42 H32 Z" fill={dark} />
        <path d="M32 16 L36 30 L32 36 L28 30 Z" fill={light} />
        <path d="M19 44.5 H45 V48 H19 Z" fill={light} />
      </>
    )
  const n = CORNERS[tier]
  const corners = Array.from({ length: n }, (_, i) => i / n)
  return (
    <>
      {corners.map((turn, i) => (
        <polygon key={turn} points={`${CENTER},${CENTER} ${point(turn, 20)} ${point(turn + 1 / n, 20)}`} fill={i < n / 2 ? (i % 2 ? dark : mid) : i % 2 ? mid : dark} />
      ))}
      <polygon points={corners.map((turn) => point(turn, 10)).join(' ')} fill={light} />
    </>
  )
}

const RING = 2 * Math.PI * 29

/** The ring fills up on the way to the next rank. Decorative: always show the rank as text or a label nearby. */
export function RankBadge({ tier, progress, className = 'size-7' }: { tier: RankTier; progress?: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={`shrink-0 ${className}`}>
      {progress !== undefined && (
        <g fill="none" strokeWidth="4" transform="rotate(-90 32 32)">
          <circle cx="32" cy="32" r="29" className="stroke-line" />
          {progress > 0 && <circle cx="32" cy="32" r="29" stroke={METAL[tier][1]} strokeDasharray={`${RING * progress} ${RING}`} />}
        </g>
      )}
      <Emblem tier={tier} />
    </svg>
  )
}

export const tierName = (tier: RankTier): string => `${tier} Hacking Tier`

/** Shown when points just pushed the player into a new rank. */
export function RankUp({ before, after }: { before: Standing; after: Standing }) {
  if (after.rank.from <= before.rank.from) return null
  return (
    <div role="status" className="flex items-center gap-5 border border-done bg-done/10 p-5">
      <RankBadge tier={after.rank.tier} progress={after.progress} className="rank-up size-20" />
      <div>
        <p className="font-mono text-sm text-done">New rank reached</p>
        <p className="mt-1 font-mono text-xl font-semibold">{after.rank.name}</p>
        <p className="mt-1 text-ash">{tierName(after.rank.tier)}</p>
      </div>
    </div>
  )
}
