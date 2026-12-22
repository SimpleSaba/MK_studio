'use client'
import { useRef, useState } from 'react'
import { gsap, useGSAP } from './gsap'
import { markIntroReady } from './intro'

/**
 * First-visit preloader: a film-leader counter, the monogram drawing itself,
 * then two shutters open to reveal the page. Shown once per browser session (~1.5 s).
 */
export function Preloader({ label }: { label: string }) {
  const root = useRef<HTMLDivElement>(null)
  const [done, setDone] = useState(false)

  useGSAP(
    () => {
      let seen = false
      try {
        seen = sessionStorage.getItem('mk-intro') === '1'
        sessionStorage.setItem('mk-intro', '1')
      } catch {}
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (seen || reduce) {
        setDone(true)
        markIntroReady()
        return
      }

      const counter = { v: 0 }
      const num = root.current!.querySelector<HTMLElement>('[data-count]')!
      const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } })
      tl.to('[data-mono] path', { strokeDashoffset: 0, duration: 1.1, stagger: 0.12 }, 0)
        .to(counter, { v: 100, duration: 1.1, ease: 'power2.inOut', onUpdate: () => (num.textContent = String(Math.round(counter.v)).padStart(3, '0')) }, 0)
        .to('[data-bar]', { scaleX: 1, duration: 1.1 }, 0)
        .to('[data-mono] path', { fill: 'var(--color-brass)', duration: 0.3 }, 0.95)
        .to('[data-content]', { opacity: 0, y: -12, duration: 0.35 }, 1.25)
        .add(() => markIntroReady(), 1.35)
        .to('[data-shutter="top"]', { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, 1.3)
        .to('[data-shutter="bottom"]', { yPercent: 100, duration: 0.9, ease: 'expo.inOut' }, 1.3)
        .add(() => setDone(true))
    },
    { scope: root },
  )

  if (done) return null

  return (
    <div ref={root} className="fixed inset-0 z-[80]" aria-hidden="true">
      <div data-shutter="top" className="absolute inset-x-0 top-0 h-1/2 bg-ink" />
      <div data-shutter="bottom" className="absolute inset-x-0 bottom-0 h-1/2 bg-ink" />
      <div data-content className="absolute inset-0 flex flex-col items-center justify-center gap-8">
        <svg data-mono viewBox="0 0 120 80" className="w-28 text-brass" fill="none">
          {/* M */}
          <path d="M8 72V8l26 40L60 8v64" stroke="currentColor" strokeWidth="1.5" strokeDasharray="260" strokeDashoffset="260" fill="transparent" />
          {/* K */}
          <path d="M76 8v64M112 8L76 44l36 28" stroke="currentColor" strokeWidth="1.5" strokeDasharray="200" strokeDashoffset="200" fill="transparent" />
        </svg>
        <div className="flex w-56 items-center gap-4">
          <span className="label text-parchment/85">{label}</span>
          <span className="h-px flex-1 bg-umber">
            <span data-bar className="block h-px origin-left scale-x-0 bg-brass" />
          </span>
          <span data-count className="label tabular-nums text-cream">
            000
          </span>
        </div>
      </div>
    </div>
  )
}
