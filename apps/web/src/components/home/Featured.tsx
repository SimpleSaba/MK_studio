'use client'
import Image from 'next/image'
import { useEffect, useRef } from 'react'
import type { Dictionary } from '@/i18n/dictionaries'
import type { Project } from '@/lib/types'
import { gsap, useGSAP } from '../motion/gsap'
import { Sunlight } from '../motion/Sunlight'
import { useLenis } from '../motion/SmoothScroll'
import { TLink } from '../motion/Transition'

type Props = { projects: Project[]; locale: string; dict: Dictionary }

/**
 * The gallery wall. Featured projects hang from a picture rail and slide sideways while you scroll down;
 * the frames swing a little with the speed, and the window light crosses the wall behind them.
 * Stacks vertically on phones.
 */
export function Featured({ projects, locale, dict }: Props) {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const lenis = useLenis()
  // A ref, so the pin is not rebuilt when Lenis arrives: a late pin would shift every ScrollTrigger below it
  const lenisRef = useRef(lenis)
  useEffect(() => {
    lenisRef.current = lenis
  }, [lenis])

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        const distance = () => track.current!.scrollWidth - window.innerWidth
        const frames = q('[data-hang]')
        const swing = gsap.utils.clamp(-2.2, 2.2)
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
            onUpdate: (self) => {
              gsap.to(frames, { rotation: swing(self.getVelocity() / 700), duration: 0.5, ease: 'power2.out', overwrite: true })
              gsap.to(frames, { rotation: 0, duration: 2.2, delay: 0.25, ease: 'elastic.out(1, 0.35)', stagger: 0.04 })
            },
          },
        })
        gsap.fromTo(q('[data-sunlight]'), { x: '-45vw' }, {
          x: '45vw', ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance()}`, scrub: true, invalidateOnRefresh: true },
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
          if (lenisRef.current) lenisRef.current.scrollTo(y, { force: true })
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
    { scope: root },
  )

  return (
    <section ref={root} className="plaster relative overflow-clip motion-reduce:md:overflow-x-auto py-24 md:h-screen md:min-h-[640px] md:py-0">
      <Sunlight held="pinned" className="left-[14%] md:left-[29%]" />
      <div className="absolute left-5 top-8 flex items-center gap-4 md:left-10 md:top-6">
        <span className="label text-ink">{dict.home.selected}</span>
        <span className="label text-ink">({String(projects.length).padStart(2, '0')})</span>
      </div>
      {/* The picture rail */}
      <span aria-hidden="true" className="absolute inset-x-0 top-16 hidden h-[3px] bg-umber shadow-[-3px_7px_8px_rgb(62_50_44/0.35)] md:block" />

      <div ref={track} className="relative mt-12 flex flex-col gap-20 px-5 md:mt-0 md:h-full md:w-max md:flex-row md:items-start md:gap-[7vw] md:px-[18vw] md:pt-[4.2rem]">
        {projects.map((p, i) => (
          <TLink key={p.slug} href={`/${locale}/projects/${p.slug}`} className="group block md:w-[min(42vw,72svh)] md:portrait:w-[min(66vw,50svh)]" data-cursor={dict.common.view}>
            {/* Hangs from the rail: turns around its top edge */}
            <div data-hang className={`relative origin-top ${i % 2 ? 'md:pt-[5svh]' : 'md:pt-[11svh]'}`}>
              {['left-[14%]', 'right-[14%]'].map((side) => (
                <span key={side} aria-hidden="true" className={`absolute top-0 hidden w-px bg-umber md:block ${side} ${i % 2 ? 'h-[5svh]' : 'h-[11svh]'}`} />
              ))}
              {/* Wooden frame, paper mount, photo. The shadow falls away from the window. */}
              <div className="border-[6px] border-umber bg-cream p-2.5 shadow-[-20px_30px_44px_-10px_rgb(62_50_44/0.6)] transition-shadow duration-700 group-hover:shadow-[-30px_44px_60px_-10px_rgb(62_50_44/0.6)] md:border-8 md:p-4">
                <div data-transition-image className={`relative overflow-hidden ${i % 2 ? 'aspect-[4/5] md:landscape:aspect-[4/3]' : 'aspect-[4/5] md:landscape:aspect-[16/10]'}`}>
                  <Image
                    data-card-img
                    src={p.cover.url}
                    alt={p.cover.alt ?? p.title}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="scale-[1.2] object-cover"
                  />
                </div>
              </div>
            </div>
            {/* Caption, like the label next to a picture in a gallery */}
            <div className="mt-7 flex gap-5 md:mt-6">
              <span className="font-display text-4xl italic leading-none text-oxblood">{String(i + 1).padStart(2, '0')}</span>
              <div className="min-w-0">
                <h3 className="font-display text-3xl leading-none text-ink transition-transform duration-700 ease-[var(--ease-expo)] group-hover:translate-x-2 md:text-4xl">
                  {p.title}
                </h3>
                <p className="label mt-3 text-ink">{[p.location, p.year].filter(Boolean).join(' — ')}</p>
                <p className="mt-2 max-w-md text-ink/85 md:line-clamp-2">{p.shortDescription}</p>
              </div>
            </div>
          </TLink>
        ))}
        <TLink href={`/${locale}/projects`} className="group flex items-center gap-6 md:self-center" data-cursor="→">
          <span className="min-w-0 font-display text-5xl italic text-ink in-[:lang(ka)]:max-md:text-[10vw] md:whitespace-nowrap md:text-7xl md:in-[:lang(ka)]:text-5xl xl:in-[:lang(ka)]:text-7xl">{dict.common.seeAll}</span>
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-umber text-2xl text-umber transition-colors group-hover:bg-umber group-hover:text-cream">→</span>
        </TLink>
      </div>

      <div className="absolute inset-x-10 bottom-6 hidden h-px bg-umber/30 md:block">
        <span data-progress className="block h-px origin-left bg-umber" />
      </div>
    </section>
  )
}
