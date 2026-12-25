'use client'
import { useRef, type ReactNode } from 'react'
import { gsap, MOTION_OK, useGSAP } from './gsap'

/** Pulls its child toward the pointer, like a magnet. */
export function Magnetic({ children, strength = 0.35, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useGSAP(
    (_, contextSafe) => {
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
      const el = ref.current!
      const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.4)' })
      const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.4)' })
      const move = contextSafe!((e: PointerEvent) => {
        const r = el.getBoundingClientRect()
        xTo((e.clientX - (r.left + r.width / 2)) * strength)
        yTo((e.clientY - (r.top + r.height / 2)) * strength)
      })
      const leave = contextSafe!(() => { xTo(0); yTo(0) })
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerleave', leave)
      return () => {
        el.removeEventListener('pointermove', move)
        el.removeEventListener('pointerleave', leave)
      }
    },
    { scope: ref },
  )
  return (
    <span ref={ref} className={`inline-block ${className ?? ''}`}>
      {children}
    </span>
  )
}

/** Fades and lifts children into view as they enter the viewport. */
export function FadeUp({ children, className, stagger = 0.08 }: { children: ReactNode; className?: string; stagger?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia(ref)
      mm.add(MOTION_OK, () => {
        gsap.from(ref.current!.children, {
          y: 40, opacity: 0, duration: 1.2, stagger,
          scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
        })
      })
    },
    { scope: ref },
  )
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
