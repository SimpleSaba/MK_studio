'use client'
import { useCallback, useEffect, useRef, type RefObject } from 'react'
import { ScrollTrigger } from '../motion/gsap'
import { useLenis } from '../motion/SmoothScroll'

/** Remembers that the visitor has already reached the last step, also on their next visit */
const SEEN = 'mk-room-seen'

/** Where each step rests, inside its own share of the scroll: the drawing is ready and its text is still there */
const REST = 0.84

const ease = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2

/**
 * For a section that stays on screen while it scrolls: a small wheel move or swipe glides to the next step and stops there.
 * Before the first and after the last step the page scrolls as usual. Dragging the scrollbar is never interrupted.
 * Once the last step was seen, scrolling is free and fast again: it only finishes the move when the visitor stops between two steps.
 */
export function useSteppedScroll(stage: RefObject<HTMLElement | null>, trigger: RefObject<ScrollTrigger | null>, total: number) {
  const lenis = useLenis()
  const busyUntil = useRef(0)
  const target = useRef(0)
  const seen = useRef(false)
  /** The running wheel gesture has already been used for a step */
  const spent = useRef(false)

  const markSeen = useCallback(() => {
    if (seen.current) return
    seen.current = true
    // Private windows can refuse storage: then it is remembered until the page is closed
    try { localStorage.setItem(SEEN, '1') } catch {}
  }, [])

  const stops = useCallback(() => {
    const st = trigger.current
    if (!st) return []
    // The last step rests at the very end, so the next scroll simply leaves the section
    return Array.from({ length: total }, (_, i) => st.start + ((i === total - 1 ? total : i + REST) / total) * (st.end - st.start))
  }, [trigger, total])

  const glide = useCallback(
    (y: number, soft = false) => {
      if (!lenis || !trigger.current) return
      const step = (trigger.current.end - trigger.current.start) / total
      const duration = Math.min(1.3, Math.max(0.5, (Math.abs(y - window.scrollY) / step) * 1.05))
      target.current = y
      busyUntil.current = performance.now() + duration * 1000 + 80
      spent.current = !soft
      // A soft move gives way as soon as the visitor scrolls again
      lenis.scrollTo(y, { duration, easing: ease, force: true, lock: !soft })
    },
    [lenis, trigger, total],
  )

  /** One step down (1) or up (-1). Past the ends it goes to the neighbouring section. */
  const go = useCallback(
    (dir: 1 | -1) => {
      const st = trigger.current
      if (!st) return
      const from = performance.now() < busyUntil.current ? target.current : window.scrollY
      const next = dir > 0 ? stops().find((y) => y > from + 4) : stops().findLast((y) => y < from - 4)
      glide(next ?? (dir > 0 ? st.end + window.innerHeight : Math.max(0, st.start - window.innerHeight)))
    },
    [glide, stops, trigger],
  )

  /** Straight to the section below */
  const skip = useCallback(() => {
    const st = trigger.current
    if (!st) return
    markSeen()
    glide(st.end + window.innerHeight)
  }, [glide, markSeen, trigger])

  useEffect(() => {
    try { seen.current ||= localStorage.getItem(SEEN) === '1' } catch {}
  }, [])

  useEffect(() => {
    const el = stage.current
    if (!lenis || !el) return

    let lastWheel = 0
    let lastDelta = 0
    let lastInput = 0
    let touching = false
    let pulled = 0
    let dir: 1 | -1 = 1
    let touch: { x: number; y: number } | null = null
    const pinned = () => {
      const st = trigger.current
      return !!st && window.scrollY >= st.start - 1 && window.scrollY <= st.end + 1
    }
    /** Nothing left to step to in this direction: the page scrolls on by itself */
    const leaving = (d: number) => {
      const s = stops()
      return d > 0 ? window.scrollY >= s[s.length - 1] - 4 : window.scrollY <= s[0] + 4
    }

    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      const now = performance.now()
      const quiet = now - lastWheel > 140
      const size = Math.abs(e.deltaY)
      const fading = size < 40 && size <= lastDelta
      lastWheel = lastInput = now
      lastDelta = size
      touching = false
      const d = e.deltaY > 0 ? 1 : -1
      if (quiet || d !== dir) pulled = 0
      dir = d
      const locked = spent.current && now < busyUntil.current
      if (quiet && !locked) spent.current = false
      if (!pinned()) return
      const gliding = locked
      // A trackpad keeps sending events after the fingers are gone: they must not start the next step
      const leftover = !quiet && spent.current && (fading || now < busyUntil.current + 300)
      if (!gliding && !leftover && (seen.current || leaving(d))) {
        busyUntil.current = 0
        return
      }
      e.preventDefault()
      e.stopImmediatePropagation()
      if (gliding || leftover) return
      pulled += size
      if (pulled < 8) return
      pulled = 0
      go(d)
    }

    // Phones: the browser's own scroll can't be stopped once it runs, so it is switched off while the section is on screen
    const sync = () => {
      el.style.touchAction = pinned() && !seen.current ? 'pan-x pinch-zoom' : ''
    }
    const touchStart = (e: TouchEvent) => {
      touch = e.touches.length === 1 && pinned() && el.style.touchAction ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
    }
    // Also for swipes that start in the section above or below
    const anyTouch = () => {
      lastInput = performance.now()
      touching = true
      if (seen.current) busyUntil.current = 0
    }
    const touchMove = (e: TouchEvent) => {
      if (!touch || e.touches.length > 1) return
      const dy = touch.y - e.touches[0].clientY
      if (Math.abs(dy) < 24 || Math.abs(dy) < Math.abs(touch.x - e.touches[0].clientX)) return
      touch = null
      if (performance.now() >= busyUntil.current) go(dy > 0 ? 1 : -1)
    }
    const key = (e: KeyboardEvent) => {
      const down = e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)
      const up = e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)
      if ((!down && !up) || e.altKey || e.ctrlKey || e.metaKey) return
      // Space presses a focused button or link
      if (e.key === ' ' && (e.target as HTMLElement).closest('a, button, input, textarea, select')) return
      lastInput = performance.now()
      touching = false
      const gliding = lastInput < busyUntil.current
      if (!pinned() || (!gliding && leaving(down ? 1 : -1))) return
      e.preventDefault()
      if (!gliding) go(down ? 1 : -1)
    }
    const pointer = () => { lastInput = 0 }

    const byVisitor = () => performance.now() >= busyUntil.current && performance.now() - lastInput < 2500 && pinned()
    // Arriving: go straight to the first step, or from below to the last one
    const arrive = (d: number) => {
      // A finger swipe keeps its own momentum, so there `settle` finishes the move when it ends
      if (touching || seen.current || !byVisitor()) return
      const s = stops()
      glide(d > 0 ? s[0] : s[s.length - 1])
    }
    // Stopped between two steps: finish the move, or go back if it has only just passed a step
    const settle = (d: number) => {
      if (!byVisitor() || leaving(d)) return
      const s = stops()
      const y = window.scrollY
      if (s.some((stop) => Math.abs(stop - y) <= 4)) return
      const near = touching ? s.find((stop) => Math.abs(stop - y) < (s[1] - s[0]) * 0.12) : undefined
      const next = near ?? (d > 0 ? s.find((stop) => stop > y) : s.findLast((stop) => stop < y))
      if (next !== undefined) glide(next, seen.current)
    }
    let wasPinned = pinned()
    let lastY = window.scrollY
    let travel = 1
    const scroll = () => {
      const y = window.scrollY
      if (y !== lastY) travel = y > lastY ? 1 : -1
      lastY = y
      const st = trigger.current
      if (!seen.current && st && y >= st.end - 4 && y <= st.end + 4 && busyUntil.current) {
        markSeen()
        sync()
      }
      const now = pinned()
      if (now === wasPinned) return
      wasPinned = now
      sync()
      if (now) arrive(travel)
    }
    const end = () => settle(travel)

    sync()
    window.addEventListener('wheel', wheel, { capture: true, passive: false })
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('touchmove', anyTouch, { passive: true })
    window.addEventListener('keydown', key)
    window.addEventListener('pointerdown', pointer)
    el.addEventListener('touchstart', touchStart, { passive: true })
    el.addEventListener('touchmove', touchMove, { passive: true })
    ScrollTrigger.addEventListener('scrollEnd', end)
    return () => {
      el.style.touchAction = ''
      window.removeEventListener('wheel', wheel, { capture: true })
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('touchmove', anyTouch)
      window.removeEventListener('keydown', key)
      window.removeEventListener('pointerdown', pointer)
      el.removeEventListener('touchstart', touchStart)
      el.removeEventListener('touchmove', touchMove)
      ScrollTrigger.removeEventListener('scrollEnd', end)
    }
  }, [lenis, stage, trigger, go, glide, stops, markSeen])

  return { go, skip }
}
