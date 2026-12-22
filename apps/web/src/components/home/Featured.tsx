'use client'
import Image from 'next/image'
import { useRef } from 'react'
import type { Dictionary } from '@/i18n/dictionaries'
import type { Project } from '@/lib/types'
import { gsap, useGSAP } from '../motion/gsap'
import { useLenis } from '../motion/SmoothScroll'
import { TLink } from '../motion/Transition'

type Props = { projects: Project[]; locale: string; dict: Dictionary }

/** Pinned section: featured projects slide sideways while you scroll down. Stacks vertically on phones. */
export function Featured({ projects, locale, dict }: Props) {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const lenis = useLenis()

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        const distance = () => track.current!.scrollWidth - window.innerWidth
        const tween = gsap.to(track.current, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        })
        // Each image drifts inside its frame and the progress bar fills
        q('[data-card-img]').forEach((img) => {
          gsap.fromTo(img, { xPercent: -8 }, {
            xPercent: 8, ease: 'none',
            scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
          })
        })
        // Tab key: slide the focused card into view (the browser can't do it inside a pinned track)
        const focus = (e: FocusEvent) => {
          const card = e.target as HTMLElement
          const st = tween.scrollTrigger
          if (!st || !card.matches(':focus-visible')) return
          root.current!.scrollLeft = 0
          const box = card.getBoundingClientRect()
          const left = box.left - track.current!.getBoundingClientRect().left
          const x = gsap.utils.clamp(0, distance(), left - (window.innerWidth - box.width) / 2)
          const y = st.start + x
          if (lenis) lenis.scrollTo(y, { force: true })
          else window.scrollTo(0, y)
        }
        const el = track.current!
        el.addEventListener('focusin', focus)
        gsap.fromTo(q('[data-progress]'), { scaleX: 0 }, {
          scaleX: 1, ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance()}`, scrub: true },
        })
        return () => el.removeEventListener('focusin', focus)
      })
    },
    { scope: root, dependencies: [lenis], revertOnUpdate: true },
  )

  return (
    <section ref={root} className="relative overflow-hidden bg-ink py-24 md:flex md:h-screen md:items-center md:py-0">
      <div className="absolute left-5 top-8 flex items-center gap-4 md:left-10 md:top-10">
        <span className="label text-brass">{dict.home.selected}</span>
        <span className="label text-parchment/80">({String(projects.length).padStart(2, '0')})</span>
      </div>

      <div ref={track} className="mt-12 flex flex-col gap-16 px-5 md:mt-0 md:w-max md:flex-row md:items-center md:gap-[6vw] md:px-[10vw]">
        {projects.map((p, i) => (
          <TLink key={p.slug} href={`/${locale}/projects/${p.slug}`} className="group block md:w-[min(46vw,74svh)]" data-cursor={dict.common.view}>
            <div className="mb-4 flex items-baseline justify-between">
              <span className="font-display text-5xl italic text-brass md:text-6xl">/{String(i + 1).padStart(2, '0')}</span>
              <span className="label text-parchment/80">{p.location} — {p.year}</span>
            </div>
            <div data-transition-image className={`relative overflow-hidden ${i % 2 ? 'aspect-[4/5] md:aspect-[4/3]' : 'aspect-[4/5] md:aspect-[16/10]'}`}>
              <Image
                data-card-img
                src={p.cover.url}
                alt={p.cover.alt ?? p.title}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="scale-[1.2] object-cover transition-[filter] duration-700 group-hover:sepia-[0.35]"
              />
              <span className="absolute inset-3 border border-cream/0 transition-[border-color] duration-700 group-hover:border-cream/40" />
            </div>
            <h3 className="mt-5 font-display text-4xl leading-none text-cream transition-transform duration-700 ease-[var(--ease-expo)] group-hover:translate-x-3 md:text-5xl">
              {p.title}
            </h3>
            <p className="mt-3 max-w-md text-parchment/70">{p.shortDescription}</p>
          </TLink>
        ))}
        <TLink href={`/${locale}/projects`} className="group flex items-center gap-6 md:pr-[10vw]" data-cursor="→">
          <span className="font-display text-5xl italic text-cream md:text-7xl">{dict.common.seeAll}</span>
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-brass text-2xl text-brass transition-colors group-hover:bg-brass group-hover:text-ink">→</span>
        </TLink>
      </div>

      <div className="absolute inset-x-10 bottom-10 hidden h-px bg-umber md:block">
        <span data-progress className="block h-px origin-left bg-brass" />
      </div>
    </section>
  )
}
