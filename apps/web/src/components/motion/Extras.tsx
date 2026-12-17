'use client'
import { useRef, type ReactNode } from 'react'
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from './gsap'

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

/** An endless marquee that speeds up and flips direction with scroll velocity. */
export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia(ref)
      mm.add(MOTION_OK, () => {
        const track = ref.current!.querySelector<HTMLElement>('[data-track]')!
        const loop = gsap.to(track, { xPercent: -50, ease: 'none', duration: 38, repeat: -1 })
        let dir = 1
        const st = ScrollTrigger.create({
          trigger: ref.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate(self) {
            const v = self.getVelocity()
            if (v !== 0) dir = v > 0 ? 1 : -1
            const boost = 1 + Math.min(Math.abs(v) / 300, 6)
            gsap.to(loop, { timeScale: dir * boost, duration: 0.2, overwrite: true })
            gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.2, ease: 'power2.out' })
          },
        })
        return () => { loop.kill(); st.kill() }
      })
    },
    { scope: ref },
  )
  const row = (key: string) => (
    <div key={key} className="flex shrink-0 items-center">
      {items.map((item, i) => (
        <span key={i} className="flex items-center">
          <span className="px-8 font-display text-[12vw] leading-none italic md:text-[7.5vw]">{item}</span>
          <span className="text-[3vw] text-brass">✦</span>
        </span>
      ))}
    </div>
  )
  return (
    <div ref={ref} className={`overflow-hidden whitespace-nowrap ${className ?? ''}`} aria-hidden="true">
      <div data-track className="flex w-max">
        {row('a')}
        {row('b')}
      </div>
    </div>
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
