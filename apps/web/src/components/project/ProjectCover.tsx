'use client'
import Image from 'next/image'
import { useRef } from 'react'
import type { Media } from '@/lib/types'
import { gsap, MOTION_OK, useGSAP } from '../motion/gsap'
import { SplitReveal } from '../motion/Reveal'

/**
 * Full-screen cover that matches the expanding image from the page transition.
 * Scrolling shrinks it into a framed photograph while the title lifts away.
 */
export function ProjectCover({ cover, title, kicker }: { cover: Media; title: string; kicker: string }) {
  const root = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: 'top top', end: '+=100%', scrub: true, pin: true },
        })
        tl.to(q('[data-cover-frame]'), { clipPath: 'inset(10% 8% 10% 8%)', ease: 'none' }, 0)
          .to(q('[data-cover-img]'), { scale: 1.25, ease: 'none' }, 0)
          .to(q('[data-cover-shade]'), { opacity: 0.6, ease: 'none' }, 0)
          .to(q('[data-cover-title]'), { yPercent: -60, opacity: 0, ease: 'none' }, 0)
          .fromTo(q('[data-cover-border]'), { opacity: 0, scale: 1.05 }, { opacity: 1, scale: 1, ease: 'none' }, 0.3)
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative h-[100svh] overflow-hidden bg-ink">
      <div data-cover-frame className="absolute inset-0 overflow-hidden" style={{ clipPath: 'inset(0% 0% 0% 0%)' }}>
        <Image data-cover-img src={cover.url} alt={cover.alt ?? title} fill preload sizes="100vw" quality={85} className="object-cover" />
        <div data-cover-shade className="absolute inset-0 bg-ink opacity-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
        {/* Top shade so the fixed header stays readable on bright photos */}
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/75 via-ink/35 to-transparent md:h-48" />
      </div>
      <div data-cover-border className="pointer-events-none absolute inset-[calc(10%-14px)_calc(8%-14px)] border border-brass/50 opacity-0" />
      <div data-cover-title className="absolute inset-x-0 bottom-10 px-5 md:bottom-14 md:px-10">
        <p className="label mb-5 text-brass-light">{kicker}</p>
        <SplitReveal as="h1" by="chars" intro delay={0.15} stagger={0.025} className="max-w-6xl font-display text-[13vw] leading-[0.88] tracking-[-0.02em] text-cream md:text-[8.5vw]">
          {title}
        </SplitReveal>
      </div>
    </section>
  )
}
