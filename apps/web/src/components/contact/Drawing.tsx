import type { ReactNode } from 'react'
import type { ProjectType } from '@/lib/types'

/**
 * A parametric elevation: the building is computed in metres from the project type and area,
 * then scaled to fit the sheet. The person next to it is always 1.75 m tall, so size reads at a glance.
 */
type Props = {
  type: ProjectType
  area: number
  /** 0 to 1: how many windows have their lights on */
  light: number
  /** Shown on the shop sign */
  name: string
  unit: string
}

const GROUND = 330
const CENTER = 270
const FLOOR = 3.2

const r = (n: number) => Math.round(n * 10) / 10
const floorsFor = (area: number) => (area <= 150 ? 1 : area <= 420 ? 2 : 3)

export function Drawing({ type, area, light, name, unit }: Props) {
  const floors = floorsFor(area)
  const perFloor = area / floors

  // Overall size in metres
  const width = type === 'apartment' ? 24 : Math.sqrt(perFloor * (type === 'interior' ? 1.3 : 1.8))
  const height = type === 'apartment' ? 18 : type === 'commercial' ? 4.2 + (floors - 1) * FLOOR : floors * FLOOR
  // Upper house floors hang over the terrace
  const extra = type === 'house' && floors > 1 ? 1.6 : 0
  // 8 m of room for the trees; the right edge of the sheet stays free for the height levels
  const scale = Math.min(34, 510 / (width + extra + 8), 230 / (height + 1))
  const left = CENTER - ((width + extra - 1.1) * scale) / 2

  const X = (m: number) => r(left + m * scale)
  const Y = (m: number) => r(GROUND - m * scale)
  const L = (m: number) => r(m * scale)

  /** Rectangle from its bottom-left corner, in metres */
  const box = (x: number, y: number, w: number, h: number) => ({ x: X(x), y: Y(y + h), width: L(w), height: L(h) })
  const line = (x1: number, y1: number, x2: number, y2: number) => `M${X(x1)} ${Y(y1)}L${X(x2)} ${Y(y2)}`

  // Lights switch on in a scattered order, not left to right
  let lamp = 0
  const glow = () => ({
    className: 'fill-brass transition-opacity duration-700',
    stroke: 'none',
    opacity: light > (lamp++ * 0.618 + 0.05) % 1 ? 0.85 : 0,
  })
  const win = (key: string, x: number, y: number, w: number, h: number, split = true) => (
    <g key={key}>
      <rect {...box(x, y, w, h)} {...glow()} />
      <rect {...box(x, y, w, h)} />
      {split && <path d={line(x + w / 2, y, x + w / 2, y + h)} strokeWidth={0.6} />}
    </g>
  )

  const parts: ReactNode[] = []
  let dim = { from: 0, to: width }
  let levels: number[] = []

  if (type === 'house') {
    const bays = Math.max(3, Math.round(width / 3))
    const bay = width / bays
    for (let f = 0; f < floors; f++) {
      const y = f * FLOOR
      const shift = f % 2 ? extra : 0
      parts.push(<rect key={`w${f}`} {...box(shift, y, width, FLOOR - 0.3)} className="fill-cream" />)
      for (let b = 0; b < bays; b++) {
        const x = shift + b * bay
        const key = `${f}-${b}`
        if (b === (f % 2 ? bays - 1 : 0)) {
          // Timber cladding
          const n = Math.round(bay / 0.28)
          const d = Array.from({ length: n }, (_, i) => line(x + (i * bay) / n, y, x + (i * bay) / n, y + FLOOR - 0.3)).join('')
          parts.push(<path key={key} d={d} strokeWidth={0.5} />)
        } else if (f === 0 && b === 1) {
          parts.push(
            <g key={key}>
              <rect {...box(x + bay / 2 - 0.55, 0, 1.1, 2.3)} className="fill-oxblood" />
              <circle cx={X(x + bay / 2 + 0.35)} cy={Y(1.05)} r={1.6} className="fill-cream" stroke="none" />
            </g>,
          )
        } else {
          parts.push(win(key, x + 0.2, y + (f ? 0.5 : 0.05), bay - 0.4, f ? 2 : 2.5))
        }
      }
      // Concrete slab
      parts.push(<rect key={`s${f}`} {...box(shift - 0.5, y + FLOOR - 0.3, width + 1, 0.3)} className="fill-ink" />)
      levels.push(y + FLOOR)
    }
    if (floors > 1) parts.push(<path key="col" d={line(width + 1.4, 0, width + 1.4, FLOOR - 0.3)} strokeWidth={2} />)
    const top = floors * FLOOR
    parts.push(<rect key="chimney" {...box(width * 0.68, top, 0.8, 0.9)} className="fill-cream" />)
  }

  if (type === 'apartment') {
    const cols = 8
    const col = width / cols
    const h = 3
    const unitW = Math.sqrt(perFloor * 1.6)
    const unitX = (width - unitW) * 0.7
    parts.push(<rect key="block" {...box(0, 0, width, 18)} className="fill-cream" />)
    parts.push(<rect key="unit" {...box(unitX, h * 2, unitW, h * floors)} className="fill-brass" fillOpacity={0.3} stroke="none" />)
    for (let f = 0; f < 6; f++) {
      parts.push(<path key={`l${f}`} d={line(-0.3, f * h, width + 0.3, f * h)} strokeWidth={f ? 0.6 : 1.4} />)
      for (let c = 0; c < cols; c++) {
        const x = c * col
        if (f === 0 && c === 3) {
          parts.push(<rect key="door" {...box(x + 0.6, 0, 1.8, 2.4)} className="fill-oxblood" />)
          continue
        }
        parts.push(win(`${f}-${c}`, x + 0.6, f * h + 0.6, col - 1.2, 1.9))
        if (f && c % 3 === 1) {
          // Balcony railing
          const rails = Array.from({ length: 7 }, (_, i) => line(x + 0.2 + i * 0.43, f * h, x + 0.2 + i * 0.43, f * h + 1)).join('')
          parts.push(<path key={`b${f}-${c}`} d={rails + line(x + 0.2, f * h + 1, x + 2.8, f * h + 1)} strokeWidth={0.6} />)
        }
      }
    }
    parts.push(<rect key="unit-line" {...box(unitX, h * 2, unitW, h * floors)} className="stroke-oxblood" strokeWidth={2.4} />)
    parts.push(<rect key="cornice" {...box(-0.5, 18, width + 1, 0.4)} className="fill-ink" />)
    dim = { from: unitX, to: unitX + unitW }
    levels = [h * 2, h * (2 + floors)]
  }

  if (type === 'interior') {
    // A section cut through the rooms, like an open doll's house
    const rooms = Math.max(2, Math.round(width / 4.2))
    const room = width / rooms
    parts.push(<rect key="back" {...box(0, 0, width, height)} className="fill-cream" stroke="none" />)
    for (let f = 0; f < floors; f++) {
      const y = f * FLOOR
      for (let i = 0; i < rooms; i++) {
        const x = i * room
        const mid = x + room / 2
        const key = `${f}-${i}`
        const kind = (f * 2 + i) % 4
        parts.push(
          <g key={key}>
            {/* Pendant lamp and its light */}
            <path d={`M${X(mid - 0.3)} ${Y(y + 2.1)}L${X(mid + 0.3)} ${Y(y + 2.1)}L${X(mid + 1.3)} ${Y(y)}L${X(mid - 1.3)} ${Y(y)}Z`} {...glow()} />
            <path d={line(mid, y + 2.9, mid, y + 2.4)} />
            <path d={`M${X(mid - 0.35)} ${Y(y + 2.1)}Q${X(mid)} ${Y(y + 2.7)} ${X(mid + 0.35)} ${Y(y + 2.1)}Z`} className="fill-ink" />
            {kind === 0 && (
              <>
                <rect {...box(mid - 1.2, y + 0.1, 2.4, 0.4)} className="fill-cream" />
                <rect {...box(mid - 1.05, y + 0.5, 2.1, 0.45)} className="fill-cream" />
                <rect {...box(mid - 1.4, y + 0.1, 0.3, 0.65)} className="fill-oxblood" />
                <rect {...box(mid + 1.1, y + 0.1, 0.3, 0.65)} className="fill-oxblood" />
              </>
            )}
            {kind === 1 && (
              <>
                <rect {...box(mid - 0.9, y + 0.72, 1.8, 0.08)} className="fill-ink" />
                <path d={line(mid - 0.7, y, mid - 0.7, y + 0.72) + line(mid + 0.7, y, mid + 0.7, y + 0.72)} />
                <path d={line(mid - 1.3, y, mid - 1.3, y + 0.95) + line(mid - 1.3, y + 0.45, mid - 0.9, y + 0.45) + line(mid - 0.9, y + 0.45, mid - 0.9, y)} />
                <path d={line(mid + 1.3, y, mid + 1.3, y + 0.95) + line(mid + 1.3, y + 0.45, mid + 0.9, y + 0.45) + line(mid + 0.9, y + 0.45, mid + 0.9, y)} />
              </>
            )}
            {kind === 2 && (
              <>
                <rect {...box(mid - 1.2, y, 0.12, 1.15)} className="fill-oxblood" />
                <rect {...box(mid - 1.08, y + 0.15, 2.2, 0.4)} className="fill-cream" />
                <rect {...box(mid - 1.02, y + 0.55, 0.55, 0.18)} className="fill-cream" />
              </>
            )}
            {kind === 3 && (
              <>
                <rect {...box(mid - 1.3, y, 2.6, 0.9)} className="fill-cream" />
                <path d={[-0.65, 0, 0.65].map((o) => line(mid + o, y, mid + o, y + 0.9)).join('')} strokeWidth={0.6} />
                <rect {...box(mid - 1.3, y + 1.5, 0.75, 0.7)} />
                <rect {...box(mid + 0.55, y + 1.5, 0.75, 0.7)} />
              </>
            )}
          </g>,
        )
        if (i) parts.push(<rect key={`p${key}`} {...box(x - 0.05, y + 2.2, 0.1, 0.7)} className="fill-ink" />)
      }
      parts.push(<rect key={`s${f}`} {...box(-0.2, y + FLOOR - 0.3, width + 0.4, 0.3)} className="fill-ink" />)
      levels.push(y + FLOOR)
    }
    parts.push(<rect key="wl" {...box(-0.2, 0, 0.2, height)} className="fill-ink" />)
    parts.push(<rect key="wr" {...box(width, 0, 0.2, height)} className="fill-ink" />)
  }

  if (type === 'commercial') {
    const bays = Math.max(3, Math.round(width / 3))
    const bay = width / bays
    parts.push(<rect key="body" {...box(0, 0, width, height)} className="fill-cream" />)
    const door = Math.floor(bays / 2)
    for (let b = 0; b < bays; b++) {
      const x = b * bay
      parts.push(win(`g${b}`, x + 0.15, b === door ? 0 : 0.4, bay - 0.3, b === door ? 2.6 : 2.2, b === door))
      // Striped awning
      const n = 4
      for (let i = 0; i < n; i++) {
        const w = bay / n
        const ax = x + i * w
        const d = `M${X(ax)} ${Y(3.1)}L${X(ax + w)} ${Y(3.1)}L${X(ax + w)} ${Y(2.5)}Q${X(ax + w / 2)} ${Y(2.2)} ${X(ax)} ${Y(2.5)}Z`
        parts.push(<path key={`a${b}-${i}`} d={d} strokeWidth={0.8} className={i % 2 ? 'fill-cream' : 'fill-oxblood'} />)
      }
      for (let f = 1; f < floors; f++) {
        const y = 4.2 + (f - 1) * FLOOR
        parts.push(win(`${f}-${b}`, x + bay * 0.22, y + 0.6, bay * 0.56, 2))
      }
    }
    parts.push(<rect key="sign" {...box(0, 3.15, width, 0.85)} className="fill-ink" />)
    parts.push(
      <text key="sign-text" x={X(width / 2)} y={Y(3.38)} textAnchor="middle" fontSize={L(0.62)} stroke="none" className="fill-brass-light font-display italic">
        {name.trim().slice(0, Math.max(8, Math.floor(width * 1.8))) || 'MK Studio'}
      </text>,
    )
    parts.push(<rect key="cornice" {...box(-0.3, height, width + 0.6, 0.3)} className="fill-ink" />)
    levels = [4.2, ...(floors > 1 ? [height] : [])]
  }

  const tree = (x: number, h: number) => (
    <g strokeWidth={0.8}>
      <path d={line(x, 0, x, h * 0.8)} />
      <circle cx={X(x)} cy={Y(h * 0.68)} r={L(h * 0.32)} className="fill-sage" fillOpacity={0.25} />
      <circle cx={X(x + h * 0.06)} cy={Y(h * 0.62)} r={L(h * 0.2)} />
      <path d={line(x, h * 0.45, x + h * 0.14, h * 0.62) + line(x, h * 0.52, x - h * 0.13, h * 0.7)} />
    </g>
  )
  const person = -1.5
  const dimY = GROUND + 34

  return (
    <svg viewBox="0 60 600 335" className="block h-auto w-full stroke-ink" fill="none" strokeWidth={1.2} strokeLinejoin="round" aria-hidden="true">
      {/* The hills around Tbilisi */}
      <path d="M0 262L58 226L96 244L168 176L214 208L262 168L330 222L392 150L452 206L500 180L600 248" strokeWidth={0.7} opacity={0.3} />
      {tree(-3, 4.6)}
      {tree(width + extra + 2.2, 3.6)}
      {parts}

      {/* Scale figure */}
      <circle cx={X(person)} cy={Y(1.62)} r={L(0.13)} className="fill-ink" />
      <path
        d={`M${X(person - 0.2)} ${Y(1.42)}L${X(person + 0.2)} ${Y(1.42)}L${X(person + 0.14)} ${Y(0.8)}L${X(person + 0.18)} ${Y(0)}L${X(person)} ${Y(0.7)}L${X(person - 0.18)} ${Y(0)}L${X(person - 0.14)} ${Y(0.8)}Z`}
        className="fill-ink"
        strokeWidth={0.6}
      />

      {/* Ground, with hatching */}
      <path d={`M16 ${GROUND}H584`} strokeWidth={2.2} />
      <path d={Array.from({ length: 47 }, (_, i) => `M${24 + i * 12} ${GROUND}l-7 8`).join('')} strokeWidth={0.6} opacity={0.6} />

      {/* Width dimension */}
      <g className="stroke-oxblood" strokeWidth={0.9}>
        <path d={`M${X(dim.from) - 8} ${dimY}H${X(dim.to) + 8}`} />
        {[X(dim.from), X(dim.to)].map((x, i) => (
          <path key={i} d={`M${x} ${dimY - 9}V${dimY + 9}M${x - 5} ${dimY + 5}L${x + 5} ${dimY - 5}`} />
        ))}
        <text x={(X(dim.from) + X(dim.to)) / 2} y={dimY + 19} textAnchor="middle" fontSize={13} stroke="none" className="fill-oxblood font-mono max-sm:text-[22px]">
          ≈ {(dim.to - dim.from).toFixed(1)}{' '}
          {/* The mono font draws Georgian as capitals, which is wrong for a unit */}
          <tspan className="in-[:lang(ka)]:font-sans">{unit}</tspan>
        </text>
      </g>

      {/* Height levels */}
      {[0, ...levels].map((l) => (
        <g key={l} strokeWidth={0.7}>
          <path d={`M540 ${Y(l)}H592M551 ${Y(l)}l-4 -6h8z`} />
          <text x={592} y={Y(l) - 4} textAnchor="end" fontSize={10} stroke="none" className="fill-ink font-mono max-sm:hidden">
            {l ? `+${l.toFixed(2)}` : '±0.00'}
          </text>
        </g>
      ))}
    </svg>
  )
}
