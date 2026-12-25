'use client'
import Image from 'next/image'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Dictionary } from '@/i18n/dictionaries'
import type { Project, ProjectType } from '@/lib/types'
import { Flip } from 'gsap/Flip'
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../motion/gsap'
import { useLenis } from '../motion/SmoothScroll'
import { TLink } from '../motion/Transition'

// Only this page needs Flip, so it is not part of the shared code
if (typeof window !== 'undefined') gsap.registerPlugin(Flip)

type Filter = 'all' | ProjectType

/** Where the sticky filter sits: under the header, or near the screen top while the header is hidden. */
const EDGE = 12 // same as `top-[12px]` on the filter bar
function barTop() {
  const header = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0
  return Math.max(EDGE, header + 4)
}

export function ProjectGrid({ projects, locale, dict }: { projects: Project[]; locale: string; dict: Dictionary }) {
  const root = useRef<HTMLDivElement>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const flipState = useRef<Flip.FlipState | null>(null)
  const reveals = useRef<gsap.core.Tween[]>([])
  const bar = useRef<HTMLDivElement>(null)
  const lenis = useLenis()

  const types = useMemo(() => {
    const present = new Set(projects.map((p) => p.projectType))
    return (['house', 'apartment', 'interior', 'commercial'] as ProjectType[]).filter((t) => present.has(t))
  }, [projects])

  const choose = (f: Filter) => {
    if (f === filter) return
    flipState.current = Flip.getState('[data-card]')
    setFilter(f)
    // Keep the filter in the URL, so Back, reload and shared links open the same list
    const url = new URL(window.location.href)
    if (f === 'all') url.searchParams.delete('type')
    else url.searchParams.set('type', f)
    window.history.replaceState(null, '', url)
  }

  // Read the filter from the URL (layout effect: before paint and before scroll is restored)
  useLayoutEffect(() => {
    const type = new URLSearchParams(window.location.search).get('type') as ProjectType | null
    if (type && types.includes(type)) setFilter(type)
  }, [types])

  // Phones: the filter is a swipeable row, so bring the chosen button into view
  useLayoutEffect(() => {
    const row = bar.current
    const button = row?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!row || !button) return
    const smooth = flipState.current && window.matchMedia(MOTION_OK).matches
    row.scrollTo({ left: button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'instant' })
  }, [filter])

  // Animate cards from their old positions to their new ones (and fade in/out the rest).
  useGSAP(
    () => {
      if (filter === 'all' && !flipState.current) return
      // Filtering moves cards, so waiting scroll reveals would keep them hidden. Finish them now.
      reveals.current.forEach((t) => {
        const targets = t.targets()
        t.scrollTrigger?.kill() // also kills the tween, so clear its styles by hand
        t.kill()
        gsap.set(targets, { clearProps: 'clipPath,transform' })
      })
      reveals.current = []
      if (!flipState.current) return

      // Filtered from further down the page: go back to the start of the list
      const top = (root.current?.getBoundingClientRect().top ?? 0) + window.scrollY - barTop()
      if (window.scrollY > top) {
        if (lenis) lenis.scrollTo(top, { immediate: true, force: true })
        else window.scrollTo(0, top)
      }

      ScrollTrigger.refresh()
      if (!window.matchMedia(MOTION_OK).matches) {
        flipState.current = null
        return
      }
      Flip.from(flipState.current, {
        targets: '[data-card]',
        duration: 0.55,
        ease: 'expo.inOut',
        stagger: 0.03,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.3 }),
      })
      flipState.current = null
    },
    { dependencies: [filter], scope: root },
  )

  // The filter follows the header: up when it hides, down when it comes back.
  // Reads the header's real position every frame, so both always move together.
  useLayoutEffect(() => {
    let last = 0
    const follow = () => {
      if (!root.current || !bar.current) return
      const natural = root.current.getBoundingClientRect().top
      const y = Math.max(natural, barTop()) - Math.max(natural, EDGE)
      if (y === last) return
      last = y
      bar.current.style.transform = `translateY(${y}px)`
    }
    gsap.ticker.add(follow)
    return () => gsap.ticker.remove(follow)
  }, [])

  // Cards reveal on scroll
  useGSAP(
    () => {
      const mm = gsap.matchMedia(root)
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>('[data-card]').forEach((card) => {
          const frame = gsap.from(card.querySelector('[data-card-frame]'), {
            clipPath: 'inset(100% 0% 0% 0%)', duration: 0.7, ease: 'expo.out',
            scrollTrigger: { trigger: card, start: 'top 98%', once: true },
          })
          const zoom = gsap.from(card.querySelector('img'), {
            scale: 1.4, duration: 1, ease: 'expo.out',
            scrollTrigger: { trigger: card, start: 'top 98%', once: true },
          })
          reveals.current.push(frame, zoom)
        })
      })
    },
    { scope: root },
  )

  const visible = filter === 'all' ? projects : projects.filter((p) => p.projectType === filter)

  return (
    <div ref={root}>
      {/* Stays on screen while scrolling; one swipeable row on phones */}
      <div
        ref={bar}
        className="pointer-events-none sticky top-[12px] z-30 -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 py-2 [scrollbar-width:none] md:mx-0 md:mb-10 md:flex-wrap md:gap-3 md:px-0"
        role="group"
        aria-label={dict.projects.filter}
      >
        {(['all', ...types] as Filter[]).map((t) => (
          <button
            key={t}
            onClick={() => choose(t)}
            aria-pressed={filter === t}
            className={`label pointer-events-auto shrink-0 rounded-full border px-5 py-3 transition-colors duration-300 ${
              filter === t ? 'border-brass bg-brass text-ink' : 'border-parchment/30 bg-ink/90 text-parchment hover:border-brass hover:text-cream'
            }`}
          >
            {dict.types[t]}
            <sup className="ml-1 opacity-80">{t === 'all' ? projects.length : projects.filter((p) => p.projectType === t).length}</sup>
          </button>
        ))}
      </div>

      <div className="grid gap-x-8 gap-y-6 md:grid-cols-2 md:gap-y-8">
        {visible.map((p) => (
          <div key={p.slug} data-card data-flip-id={p.slug}>
            <TLink href={`/${locale}/projects/${p.slug}`} className="group block" data-cursor={dict.common.view}>
              <div data-transition-image data-card-frame className="relative aspect-[4/5] overflow-hidden md:landscape:aspect-[4/3]">
                <Image
                  src={p.cover.url}
                  alt={p.cover.alt ?? p.title}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  quality={65}
                  className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-expo)] group-hover:scale-105"
                />
                {/* Dark gradient so the text stays readable on bright photos */}
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-ink/90 via-ink/60 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
                  <h2 className="font-display text-3xl text-cream transition-[font-style] md:text-4xl group-hover:italic">{p.title}</h2>
                  {/* Spec line, like the EXIF caption of a film photo */}
                  <p className="label mt-2 flex flex-wrap gap-x-6 text-brass-light">
                    <span>{[dict.types[p.projectType], p.location].filter(Boolean).join(' · ')}</span>
                    {/* Never split: "150" and "m²" stay on one line */}
                    <span className="whitespace-nowrap">
                      {p.year}
                      {p.year && p.area ? ' · ' : null}
                      {p.area ? <>{p.area} <span className="normal-case">{dict.contact.form.sqm}</span></> : null}
                    </span>
                  </p>
                </div>
              </div>
            </TLink>
          </div>
        ))}
      </div>
    </div>
  )
}
