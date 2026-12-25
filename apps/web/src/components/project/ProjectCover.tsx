'use client'
import Image from 'next/image'
import { useRef } from 'react'
import type { Media } from '@/lib/types'
import { gsap, MOTION_OK, useGSAP } from '../motion/gsap'
import { SplitReveal } from '../motion/Reveal'

/**
 * Full-screen cover that matches the expanding image from the page transition.
 * Scrolling shrinks it into a picture that hangs on the wall behind it, while the title lifts away.
 */
export function ProjectCover({ cover, title, kicker, facts }: { cover: Media; title: string; kicker: string; facts: string[] }) {
  const root = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: 'top top', end: '+=45%', scrub: true, pin: true },
        })
        tl.to(q('[data-cover-frame]'), { clipPath: 'inset(10% 8% 10% 8%)', ease: 'none' }, 0)
          .to(q('[data-cover-img]'), { scale: 1.25, ease: 'none' }, 0)
          .to(q('[data-cover-title]'), { yPercent: -60, opacity: 0, ease: 'none' }, 0)
          .fromTo(q('[data-cover-border]'), { opacity: 0, scale: 1.05 }, { opacity: 1, scale: 1, ease: 'none' }, 0.3)
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative h-[100svh] overflow-hidden">
      <div data-cover-frame className="absolute inset-0 overflow-hidden" style={{ clipPath: 'inset(0% 0% 0% 0%)' }}>
        <Image data-cover-img src={cover.url} alt={cover.alt ?? title} fill preload sizes="100vw" quality={75} className="object-cover" />
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-ink/85 via-ink/45 to-transparent" />
        {/* Top shade so the fixed header stays readable on bright photos */}
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/75 via-ink/35 to-transparent md:h-48" />
      </div>
      <div data-cover-border className="pointer-events-none absolute inset-[calc(10%-14px)_calc(8%-14px)] border border-brass/50 opacity-0" />
      <div data-cover-title className="absolute inset-x-0 bottom-10 px-5 md:bottom-14 md:px-10">
        <p className="label mb-5 text-cream">{kicker}</p>
        <SplitReveal as="h1" by="chars" intro delay={0.15} stagger={0.025} className="max-w-6xl font-display text-[13vw] leading-[0.88] tracking-[-0.02em] text-cream md:text-[8.5vw]">
          {title}
        </SplitReveal>
        {facts.length > 0 && (
          <p className="label mt-6 flex flex-wrap gap-x-8 gap-y-1 text-cream md:mt-8 md:[--label-size:0.9375rem]">
            {facts.map((f) => <span key={f} className="normal-case">{f}</span>)}
          </p>
        )}
      </div>
    </section>
  )
}
