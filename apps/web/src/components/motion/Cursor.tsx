'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { gsap } from './gsap'

/**
 * Custom cursor: a sand dot plus a ring that grows into a labelled disc
 * over elements with data-cursor="View" (or any label). Fine pointers only.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLSpanElement>(null)
  const pathname = usePathname()
  /** What the cursor shows now; null = check again */
  const state = useRef<{ label: string; light: boolean } | null>(null)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduce) return
    document.documentElement.classList.add('has-cursor')

    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.02, ease: 'power3' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.02, ease: 'power3' })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.08, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.08, ease: 'power3' })
    let shown = false
    let inside = false
    let pressed = false
    let x = 0
    let y = 0

    /** Match the cursor to the element under it */
    const check = () => {
      const under = document.elementFromPoint(x, y)
      // Dark cursor on the light sections, but not on a dark button inside them
      const light = !!under?.closest('.plaster, .bg-umber')?.matches('.plaster')
      const target = under?.closest<HTMLElement>('[data-cursor], a, button')
      const label = target?.dataset.cursor ?? (target ? '·' : '')
      if (state.current?.label === label && state.current.light === light) return
      state.current = { label, light }
      const big = label && label !== '·'
      if (text.current) text.current.textContent = big ? label : ''
      gsap.to(ring.current, {
        width: big ? 104 : label ? 54 : 34,
        height: big ? 104 : label ? 54 : 34,
        backgroundColor: big ? 'rgba(191,166,143,0.94)' : 'rgba(191,166,143,0)',
        borderColor: big ? 'rgba(191,166,143,0)' : light ? 'rgba(24,18,16,0.6)' : 'rgba(238,231,222,0.5)',
        duration: 0.5,
        ease: 'expo.out',
      })
      gsap.to(dot.current, { scale: big ? 0 : 1, backgroundColor: light ? '#181210' : '#bfa68f', duration: 0.3 })
    }

    const move = (e: PointerEvent) => {
      if (!shown) {
        // First move: appear at the pointer instead of flying in from the corner
        shown = true
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY })
        gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.3 })
      }
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY)
      x = e.clientX
      y = e.clientY
      inside = true
      check()
    }
    // The page also moves under a resting mouse: scrolling, the photo viewer, filtered cards
    const timer = setInterval(() => inside && !pressed && check(), 120)
    const leave = () => { inside = false; gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.3 }) }
    const enter = () => shown && gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.3 })
    const down = () => { pressed = true; gsap.to(ring.current, { scale: 0.85, duration: 0.2 }) }
    const up = () => { pressed = false; gsap.to(ring.current, { scale: 1, duration: 0.4 }) }

    window.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', leave)
    document.addEventListener('pointerenter', enter)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      document.removeEventListener('pointerenter', enter)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      clearInterval(timer)
    }
  }, [])

  // Reset the label after navigation
  useEffect(() => {
    state.current = null
    if (text.current) text.current.textContent = ''
    gsap.set(ring.current, { width: 34, height: 34, backgroundColor: 'rgba(191,166,143,0)', borderColor: 'rgba(238,231,222,0.5)' })
    gsap.set(dot.current, { scale: 1 })
  }, [pathname])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] hidden [@media(hover:hover)_and_(pointer:fine)]:block">
      <div ref={ring} className="absolute left-0 top-0 flex h-[34px] w-[34px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-cream/50 opacity-0">
        <span ref={text} className="label text-[0.65rem] text-ink" />
      </div>
      <div ref={dot} className="absolute left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brass opacity-0" />
    </div>
  )
}
