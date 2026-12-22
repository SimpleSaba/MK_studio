'use client'
import Image from 'next/image'
import { useRef } from 'react'
import type { Media } from '@/lib/types'
import { gsap, MOTION_OK, useGSAP } from '../motion/gsap'
import { onIntroReady } from '../motion/intro'
import { SplitReveal } from '../motion/Reveal'
import { TLink } from '../motion/Transition'

type Props = { title: string; subtitle: string; image: Media; scrollLabel: string; projectsLabel: string; locale: string }

export function Hero({ title, subtitle, image, scrollLabel, projectsLabel, locale }: Props) {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.set(q('[data-hero-frame]'), { clipPath: 'inset(18% 30% 18% 30%)' })
        gsap.set(q('[data-hero-img]'), { scale: 1.45 })
        gsap.set(q('[data-hero-fade]'), { opacity: 0, y: 20 })
        gsap.set(q('[data-hero-line]'), { scaleX: 0 })

        const off = onIntroReady(() => {
          gsap.timeline()
            .to(q('[data-hero-frame]'), { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'expo.inOut' })
            .to(q('[data-hero-img]'), { scale: 1.08, duration: 2.6, ease: 'expo.out' }, 0.2)
            .to(q('[data-hero-line]'), { scaleX: 1, duration: 1.4, stagger: 0.1, ease: 'expo.inOut' }, 0.6)
            .to(q('[data-hero-fade]'), { opacity: 1, y: 0, duration: 1.2, stagger: 0.08 }, 1.1)
        })

        // Scroll away: image sinks, title lifts and blurs out
        gsap.to(q('[data-hero-img]'), {
          yPercent: 18, ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
        gsap.to(q('[data-hero-title]'), {
          yPercent: -40, opacity: 0, filter: 'blur(8px)', ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: '80% top', scrub: true },
        })
        return off
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink">
      <div data-hero-frame className="absolute inset-0 overflow-hidden">
        <Image data-hero-img src={image.url} alt={image.alt ?? ''} fill preload sizes="100vw" quality={85} className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/50 via-transparent to-ink/90" />
        {/* Top shade so the fixed header stays readable on bright photos */}
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/75 via-ink/35 to-transparent md:h-48" />
      </div>

      {/* Art-deco frame lines */}
      <div className="pointer-events-none absolute inset-4 md:inset-8">
        <span data-hero-line className="absolute inset-x-0 top-0 h-px origin-left bg-brass/60 md:top-12" />
        <span data-hero-line className="absolute inset-x-0 bottom-0 h-px origin-right bg-brass/60" />
      </div>

      <div data-hero-title className="absolute inset-x-0 bottom-[16%] px-5 md:px-10">
        <SplitReveal as="h1" by="chars" intro delay={0.9} className="font-display text-[19vw] leading-[0.82]! tracking-[-0.03em] text-cream md:text-[15vw]">
          <span lang="en">{title}</span>
        </SplitReveal>
        {/* Under the title, where the photo is always dark enough to read it */}
        <p
          data-hero-fade
          className="label mt-6 flex items-center gap-3 text-cream [--label-size:0.875rem] [text-shadow:0_1px_12px_rgb(14_11_9/0.8)] md:mt-8 md:[--label-size:1.0625rem]"
        >
          <span aria-hidden className="block h-px w-8 shrink-0 bg-brass-light md:w-12" />
          {subtitle}
        </p>
        <div data-hero-fade className="mt-6 md:absolute md:bottom-0 md:right-10 md:mt-0">
          <TLink
            href={`/${locale}/projects`}
            className="group label inline-flex min-h-12 items-center gap-3 rounded-full border border-brass-light/70 bg-ink/60 px-6 text-cream transition-colors duration-500 hover:border-brass hover:bg-brass hover:text-ink"
          >
            {projectsLabel}
            <span aria-hidden="true" className="transition-transform duration-500 ease-expo group-hover:translate-x-1">→</span>
          </TLink>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-5 pb-8 md:px-10" lang={locale}>
        <span data-hero-fade className="label text-parchment/85">41.69° N — 44.80° E</span>
        <span data-hero-fade className="label flex items-center gap-3 text-parchment/85">
          {scrollLabel}
          <span className="relative block h-10 w-px overflow-hidden bg-parchment/20">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollhint_2s_ease-in-out_infinite] bg-brass" />
          </span>
        </span>
        <span data-hero-fade className="label hidden text-parchment/85 md:inline">Est. 2016</span>
      </div>
      <style>{`@keyframes scrollhint{0%{transform:translateY(-100%)}100%{transform:translateY(200%)}}`}</style>
    </section>
  )
}
