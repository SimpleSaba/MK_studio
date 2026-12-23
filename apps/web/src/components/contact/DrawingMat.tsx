'use client'
import { useEffect, useRef } from 'react'
import { MOTION_OK } from '../motion/gsap'
import { onIntroReady } from '../motion/intro'

/* ---------- The plan, in grid units: 32 wide, 40 high. A house on top, its garden below. ---------- */

const PLAN = { w: 32, h: 40 }

type Point = [number, number]
/** One pencil line, as points. `pen` 0 = the visitor (cream, by hand), 1 = the studio (brass, with a ruler) */
type Stroke = { points: Point[]; length: number; pen: 0 | 1; soft?: boolean }

const TAU = Math.PI * 2

function buildPlan(): Stroke[] {
  const list: Stroke[] = []
  const add = (pen: 0 | 1, points: Point[], soft?: boolean) => {
    let length = 0
    for (let i = 1; i < points.length; i++) length += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1])
    list.push({ points, length, pen, soft })
  }
  const line = (pen: 0 | 1, x1: number, y1: number, x2: number, y2: number, soft?: boolean) => add(pen, [[x1, y1], [x2, y2]], soft)
  const arc = (pen: 0 | 1, x: number, y: number, r: number, from: number, to: number, soft?: boolean) => {
    const n = Math.max(6, Math.ceil(Math.abs(to - from) * 8))
    add(pen, Array.from({ length: n + 1 }, (_, i): Point => {
      const a = from + ((to - from) * i) / n
      return [x + Math.cos(a) * r, y + Math.sin(a) * r]
    }), soft)
  }
  const box = (pen: 0 | 1, x: number, y: number, w: number, h: number, soft?: boolean) =>
    add(pen, [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], soft)
  /** Two parallel lines */
  const wall = (x1: number, y1: number, x2: number, y2: number) => {
    const t = 0.17
    const across = x1 === x2 ? [t, 0] : [0, t]
    line(1, x1 - across[0], y1 - across[1], x2 - across[0], y2 - across[1])
    line(1, x1 + across[0], y1 + across[1], x2 + across[0], y2 + across[1])
  }
  const tree = (x: number, y: number, r: number) => {
    arc(0, x, y, r, 0, TAU)
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.3
      line(0, x, y, x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, true)
    }
  }
  /** Dimension line with slashes at both ends */
  const size = (x1: number, y1: number, x2: number, y2: number) => {
    line(1, x1, y1, x2, y2, true)
    for (const [x, y] of [[x1, y1], [x2, y2]]) line(1, x - 0.3, y + 0.3, x + 0.3, y - 0.3)
  }

  // Outside walls
  wall(3, 3, 20, 3); wall(20, 3, 20, 7); wall(20, 7, 29, 7); wall(29, 7, 29, 19); wall(29, 19, 18, 19)
  wall(18, 19, 18, 23); wall(18, 23, 3, 23); wall(3, 23, 3, 3)
  // Bed and the bedroom door
  box(0, 5, 4, 3.6, 4.2); box(0, 5.3, 4.3, 1.4, 1, true); box(0, 6.9, 4.3, 1.4, 1, true)
  // Rooms
  wall(11, 3, 11, 10); wall(3, 10, 8.5, 10); wall(10, 10, 14, 10); wall(15.5, 10, 20, 10); wall(20, 7, 20, 12)
  wall(20, 14, 20, 19); wall(3, 16, 6, 16); wall(7.5, 16, 11, 16); wall(11, 16, 11, 20); wall(11, 21.5, 11, 23)
  // Doors
  line(1, 10, 10, 10, 8.5); arc(1, 10, 10, 1.5, -Math.PI / 2, -Math.PI, true)
  line(1, 14, 10, 14, 11.5); arc(1, 14, 10, 1.5, Math.PI / 2, 0, true)
  line(1, 6, 16, 6, 14.5); arc(1, 6, 16, 1.5, -Math.PI / 2, 0, true)
  line(1, 11, 20, 12.5, 20); arc(1, 11, 20, 1.5, 0, Math.PI / 2, true)
  // The big table with its chairs, kitchen, sofa, bath
  arc(0, 24.5, 13.6, 2, 0, TAU)
  for (let i = 0; i < 7; i++) arc(0, 24.5 + Math.cos((i / 7) * TAU) * 2.8, 13.6 + Math.sin((i / 7) * TAU) * 2.8, 0.45, 0, TAU, true)
  box(0, 21, 7.8, 7.2, 1.2); arc(0, 23, 8.4, 0.3, 0, TAU, true); arc(0, 24, 8.4, 0.3, 0, TAU, true)
  box(0, 12.6, 20.6, 4.2, 1.7); line(0, 14.7, 20.6, 14.7, 22.3, true)
  box(0, 13, 4, 5, 2.2); arc(0, 15.5, 5.1, 0.3, 0, TAU, true)
  box(0, 4, 17.4, 2.4, 4.4); arc(0, 5.2, 19.6, 0.8, 0, TAU, true)
  // Stairs
  for (let i = 0; i < 9; i++) line(1, 12.4 + i * 0.7, 11.6, 12.4 + i * 0.7, 14, true)
  line(1, 12.4, 12.8, 18, 12.8)
  // Sizes
  size(3, 1.7, 20, 1.7); size(30.6, 7, 30.6, 19); size(1.4, 3, 1.4, 23)
  // Garden: pool, stepping stones, trees
  box(1, 10.5, 28, 12, 5.4); box(1, 10.9, 28.4, 11.2, 4.6, true)
  add(0, Array.from({ length: 25 }, (_, i): Point => [12 + i * 0.38, 30.4 + Math.sin(i * 0.8) * 0.16]), true)
  add(0, Array.from({ length: 19 }, (_, i): Point => [13 + i * 0.38, 31.4 + Math.sin(i * 0.8) * 0.16]), true)
  for (let i = 0; i < 5; i++) box(0, 14 + (i % 2) * 0.4, 23.6 + i * 0.85, 1.5, 0.55, true)
  tree(24.4, 23, 2.2); tree(27.8, 27.6, 1.7); tree(5.6, 28.4, 2.5); tree(4, 34.6, 1.7); tree(27, 34.4, 2.4); tree(12.4, 37, 1.5)
  return list
}

/** The visitor's own line, and the straight one the studio answers with */
type Trail = { points: { x: number; y: number; t: number }[] }
type Answer = { x1: number; y1: number; x2: number; y2: number; born: number; label: string }

const DRAW = 7500 // ms for the whole plan
const TRAIL = 2600 // ms until the visitor's line is gone
const ANSWER = 3200

const CREAM = '238,231,222'
const BRASS = '214,180,132'

/**
 * Background of the contact page: the title says "let's draw together", so two pencils draw a house on a dark
 * green drawing mat. The mouse is a pencil too: its loose line is answered with a straight, measured one.
 * Put it first in a `relative isolate` parent.
 */
export function DrawingMat({ unit }: { unit: string }) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = root.current!
    const cv = canvas.current!
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const motion = window.matchMedia(MOTION_OK).matches
    const strokes = buildPlan()
    const totals = [0, 0]
    // Every pencil draws its own lines one after the other; both finish at the same time
    const starts = strokes.map((s) => {
      const from = totals[s.pen]
      totals[s.pen] += s.length
      return from
    })

    let started = motion ? 0 : -1e9
    let raf = 0
    let dirty = true
    let trail: Trail = { points: [] }
    let answers: Answer[] = []
    let font = 'monospace'

    const drawPlan = (now: number, width: number, height: number) => {
      const grid = Math.max(width / PLAN.w, 30)
      const box = el.getBoundingClientRect()
      const scroll = Math.max(0, -box.top)
      const room = Math.max(1, box.height - height)
      // The mat moves slower than the page, and never further than the plan is long
      const shift = motion ? Math.min(scroll * 0.5, (scroll / room) * Math.max(0, PLAN.h * grid - height)) : 0
      const time = started ? Math.min(1, (now - started) / DRAW) : 0
      const eased = 1 - (1 - time) ** 1.8
      const left = (width - PLAN.w * grid) / 2

      ctx.lineJoin = ctx.lineCap = 'round'
      strokes.forEach((s, i) => {
        const done = eased * totals[s.pen] - starts[i]
        if (done <= 0) return
        ctx.beginPath()
        let rest = done
        let tip: Point = s.points[0]
        ctx.moveTo(left + tip[0] * grid, tip[1] * grid - shift)
        for (let k = 1; k < s.points.length && rest > 0; k++) {
          const [ax, ay] = s.points[k - 1]
          const [bx, by] = s.points[k]
          const long = Math.hypot(bx - ax, by - ay) || 1e-6
          const part = Math.min(1, rest / long)
          tip = [ax + (bx - ax) * part, ay + (by - ay) * part]
          // Lines made by hand are never quite straight
          const bend = s.pen === 0 && long > 1 ? Math.sin(i * 7.3 + k) * 0.035 : 0
          ctx.quadraticCurveTo(
            left + ((ax + tip[0]) / 2 + bend) * grid, ((ay + tip[1]) / 2 + bend) * grid - shift,
            left + tip[0] * grid, tip[1] * grid - shift,
          )
          rest -= long
        }
        ctx.strokeStyle = s.pen ? `rgba(${BRASS},${s.soft ? 0.16 : 0.27})` : `rgba(${CREAM},${s.soft ? 0.1 : 0.18})`
        ctx.lineWidth = s.soft ? 1 : 1.3
        ctx.stroke()
        if (done < s.length && time < 1) {
          ctx.beginPath()
          ctx.arc(left + tip[0] * grid, tip[1] * grid - shift, 3, 0, TAU)
          ctx.fillStyle = `rgba(${s.pen ? BRASS : CREAM},0.9)`
          ctx.fill()
        }
      })
      return time < 1
    }

    /** Rubs the plan out behind the questions, so its lines never run through the small text */
    const quiet = (width: number, height: number) => {
      ctx.globalCompositeOperation = 'destination-out'
      if (width >= 1024) {
        // The questions are the left column
        const fade = ctx.createLinearGradient(0, 0, width * 0.46, 0)
        fade.addColorStop(0, 'rgba(0,0,0,0.8)')
        fade.addColorStop(0.82, 'rgba(0,0,0,0.8)')
        fade.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = fade
      } else ctx.fillStyle = 'rgba(0,0,0,0.65)'
      ctx.fillRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'source-over'
    }

    const drawHand = (now: number) => {
      trail.points = trail.points.filter((p) => now - p.t < TRAIL)
      const pts = trail.points
      ctx.lineWidth = 1.8
      for (let i = 1; i < pts.length; i++) {
        // A new line starts where the pencil was lifted
        if (pts[i].t - pts[i - 1].t > 200) continue
        const age = (now - pts[i].t) / TRAIL
        ctx.beginPath()
        ctx.moveTo(pts[i - 1].x, pts[i - 1].y)
        ctx.lineTo(pts[i].x, pts[i].y)
        ctx.strokeStyle = `rgba(${CREAM},${0.38 * (1 - age) ** 1.4})`
        ctx.stroke()
      }
      answers = answers.filter((a) => now - a.born < ANSWER)
      for (const a of answers) {
        const age = now - a.born
        const grow = 1 - (1 - Math.min(1, age / 520)) ** 3
        const alpha = age > ANSWER - 1000 ? (ANSWER - age) / 1000 : 1
        const x = a.x1 + (a.x2 - a.x1) * grow
        const y = a.y1 + (a.y2 - a.y1) * grow
        ctx.strokeStyle = ctx.fillStyle = `rgba(${BRASS},${0.55 * alpha})`
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.moveTo(a.x1, a.y1)
        ctx.lineTo(x, y)
        for (const [px, py] of [[a.x1, a.y1], [x, y]]) {
          ctx.moveTo(px - 6, py + 6)
          ctx.lineTo(px + 6, py - 6)
        }
        ctx.stroke()
        if (age > 350) {
          let turn = Math.atan2(a.y2 - a.y1, a.x2 - a.x1)
          if (Math.abs(turn) > Math.PI / 2 + 0.01) turn += Math.PI
          ctx.save()
          ctx.translate((a.x1 + a.x2) / 2, (a.y1 + a.y2) / 2)
          ctx.rotate(turn)
          ctx.font = `13px ${font}`
          ctx.textAlign = 'center'
          ctx.globalAlpha = Math.min(1, (age - 350) / 250)
          ctx.fillText(a.label, 0, -9)
          ctx.restore()
        }
      }
      return pts.length > 0 || answers.length > 0
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!dirty) return
      const width = cv.clientWidth
      const height = cv.clientHeight
      ctx.clearRect(0, 0, width, height)
      const drawing = drawPlan(now, width, height)
      quiet(width, height)
      const hand = drawHand(now)
      // Nothing moves any more: wait for the next scroll or mouse move
      dirty = drawing || hand
    }

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 2)
      cv.width = Math.round(cv.clientWidth * ratio)
      cv.height = Math.round(cv.clientHeight * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      font = getComputedStyle(cv).fontFamily
      dirty = true
    }
    const size = new ResizeObserver(resize)
    size.observe(cv)
    resize()

    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting) raf = requestAnimationFrame(frame)
    })
    seen.observe(el)

    // The visitor's pencil
    let from: { x: number; y: number } | null = null
    let far = 0
    let pause = 0
    const answer = () => {
      const last = trail.points[trail.points.length - 1]
      if (from && last && far > 110) {
        const long = Math.hypot(last.x - from.x, last.y - from.y)
        if (long > 90) {
          // The ruler snaps to every 15 degrees
          const snap = Math.PI / 12
          const turn = Math.round(Math.atan2(last.y - from.y, last.x - from.x) / snap) * snap
          const metres = long / 48
          answers = [...answers.slice(-3), {
            x1: from.x, y1: from.y, x2: from.x + Math.cos(turn) * long, y2: from.y + Math.sin(turn) * long,
            born: performance.now(), label: `${metres.toFixed(1)} ${unit}`,
          }]
        }
      }
      from = null
      far = 0
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      clearTimeout(pause)
      // The pencil is lifted over buttons and over things that lie on the mat, and it rests while the visitor is typing
      const over = e.target as Element | null
      if (!over || !el.parentElement?.contains(over) || over.closest('a, button, [type=range], [data-on-mat]') || document.activeElement?.matches('input:not([type=radio], [type=range]), textarea')) return answer()
      const box = cv.getBoundingClientRect()
      const point = { x: e.clientX - box.left, y: e.clientY - box.top, t: performance.now() }
      const last = trail.points[trail.points.length - 1]
      if (last && from) far += Math.hypot(point.x - last.x, point.y - last.y)
      from ??= point
      trail.points.push(point)
      dirty = true
      if (far > 420) answer()
      else pause = window.setTimeout(answer, 200)
    }
    const scroll = () => {
      // The pencil lines stay on the glass while the mat moves away, so a scroll wipes them
      trail = { points: [] }
      from = null
      dirty = true
    }
    let off = () => {}
    if (motion) {
      off = onIntroReady(() => { started = performance.now(); dirty = true }) ?? off
      window.addEventListener('pointermove', move, { passive: true })
      window.addEventListener('scroll', scroll, { passive: true })
    }
    return () => {
      off()
      clearTimeout(pause)
      cancelAnimationFrame(raf)
      size.disconnect()
      seen.disconnect()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', scroll)
    }
  }, [unit])

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="sticky top-0 h-[100svh] bg-[#161c16]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_90%_at_60%_35%,#2b3529,transparent_75%)]" />
        {/* The printed grid of the mat */}
        <div className="absolute inset-0 bg-[linear-gradient(rgb(190_205_170/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(190_205_170/0.05)_1px,transparent_1px),linear-gradient(rgb(190_205_170/0.07)_1px,transparent_1px),linear-gradient(90deg,rgb(190_205_170/0.07)_1px,transparent_1px)] bg-[size:24px_24px,24px_24px,120px_120px,120px_120px]" />
        {/* Darker and calmer behind the questions */}
        <div className="absolute inset-0 bg-[#141914]/60 lg:bg-transparent lg:bg-[linear-gradient(90deg,rgb(20_25_20/0.8)_36%,transparent_50%)]" />
        <canvas ref={canvas} className="absolute inset-0 h-full w-full font-mono" />
      </div>
    </div>
  )
}
