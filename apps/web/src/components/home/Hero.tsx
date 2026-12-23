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
        // Four different numbers on purpose: browsers shorten equal pairs to `inset(18% 30%)`,
        // and GSAP then animates only two sides, so the window opens from a corner
        gsap.set(q('[data-hero-frame]'), { clipPath: 'inset(18% 30% 18.01% 30.01%)' })
        gsap.set(q('[data-hero-img]'), { scale: 1.45 })
        gsap.set(q('[data-hero-fade]'), { opacity: 0, y: 20 })
        gsap.set(q('[data-hero-line]'), { scaleX: 0 })

        const off = onIntroReady(() => {
          gsap.timeline()
            .to(q('[data-hero-frame]'), { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'expo.inOut' })
            .to(q('[data-hero-img]'), { scale: 1, duration: 2.6, ease: 'expo.out' }, 0.2)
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
      {/* The cover has the MK letters inside the photo. Upright screens get a 5:6 frame, the narrowest crop
          that still shows both letters; the text then sits below them. */}
      <div data-hero-frame className="absolute inset-x-0 top-0 h-full overflow-hidden portrait:aspect-[5/6] portrait:h-auto">
        <Image
          data-hero-img
          src={image.url}
          alt={image.alt ?? ''}
          fill
          preload
          // The photo is cropped by height, so it is drawn wider than the screen
          sizes="(orientation: portrait) 215vw, max(100vw, 179vh)"
          quality={85}
          className="object-cover"
        />
        {/* Dark only at the bottom and behind the text, so the room keeps its daylight */}
        <div className="absolute inset-x-0 bottom-0 h-2/5 portrait:md:h-3/4 bg-gradient-to-t from-ink via-ink/45 to-transparent portrait:md:via-ink/70" />
        <div className="absolute bottom-0 left-0 h-3/4 w-3/4 bg-[radial-gradient(ellipse_at_bottom_left,rgb(24_18_16/0.85),transparent_70%)] portrait:hidden" />
        {/* Top shade so the fixed header stays readable on bright photos */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink/75 via-ink/40 to-transparent md:h-36" />
      </div>

      {/* Art-deco frame lines */}
      <div className="pointer-events-none absolute inset-4 md:inset-8">
        <span data-hero-line className="absolute inset-x-0 top-0 h-px origin-left bg-brass/60 md:top-12" />
        <span data-hero-line className="absolute inset-x-0 bottom-0 h-px origin-right bg-brass/60" />
      </div>

      <div data-hero-title className="absolute inset-x-0 bottom-[14%] px-5 md:px-10">
        {/* Small on purpose: the big MK is already in the photo */}
        <h1>
          <span data-hero-fade className="label mb-4 flex items-center gap-3 text-brass-light md:mb-5 md:[--label-size:1rem]">
            <span aria-hidden className="block h-px w-8 shrink-0 bg-brass-light md:w-12" />
            <span lang="en">{title}</span>
          </span>
          <SplitReveal as="span" by="words" intro delay={0.9} className="block text-balance font-display leading-[1.05] text-cream landscape:md:max-w-[62vw] portrait:text-[9.5vw] md:portrait:text-[7.5vw] landscape:text-[4.4vw]">
            {subtitle}
          </SplitReveal>
        </h1>
        <div data-hero-fade className="mt-6 landscape:md:absolute landscape:md:bottom-0 landscape:md:right-10 landscape:md:mt-0">
          <TLink
            href={`/${locale}/projects`}
            className="group label inline-flex min-h-12 items-center gap-3 rounded-full border border-brass-light/70 bg-ink/60 px-6 text-cream transition-colors duration-500 hover:border-brass hover:bg-brass hover:text-ink"
          >
            {projectsLabel}
            <span aria-hidden="true" className="transition-transform duration-500 ease-expo group-hover:translate-x-1">→</span>
          </TLink>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-5 pb-8 md:grid md:grid-cols-[1fr_auto_1fr] md:px-10" lang={locale}>
        <span data-hero-fade className="label text-parchment/85" lang="en">Est. 2016</span>
        <span data-hero-fade className="label flex items-center gap-3 text-parchment/85">
          {scrollLabel}
          <span className="relative block h-10 w-px overflow-hidden bg-parchment/20">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollhint_2s_ease-in-out_infinite] bg-brass" />
          </span>
        </span>
      </div>
      <style>{`@keyframes scrollhint{0%{transform:translateY(-100%)}100%{transform:translateY(200%)}}`}</style>
    </section>
  )
}
