'use client'
import Image from 'next/image'
import { useMemo, useRef, useState } from 'react'
import type { Dictionary } from '@/i18n/dictionaries'
import type { Project, ProjectType } from '@/lib/types'
import { Flip, gsap, MOTION_OK, useGSAP } from '../motion/gsap'
import { TLink } from '../motion/Transition'

type Filter = 'all' | ProjectType

export function ProjectGrid({ projects, locale, dict }: { projects: Project[]; locale: string; dict: Dictionary }) {
  const root = useRef<HTMLDivElement>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const flipState = useRef<Flip.FlipState | null>(null)

  const types = useMemo(() => {
    const present = new Set(projects.map((p) => p.projectType))
    return (['house', 'apartment', 'interior', 'commercial'] as ProjectType[]).filter((t) => present.has(t))
  }, [projects])

  const choose = (f: Filter) => {
    if (f === filter) return
    flipState.current = Flip.getState('[data-card]')
    setFilter(f)
  }

  // Animate cards from their old positions to their new ones (and fade in/out the rest).
  useGSAP(
    () => {
      if (!flipState.current) return
      Flip.from(flipState.current, {
        targets: '[data-card]',
        duration: 0.9,
        ease: 'expo.inOut',
        absolute: true,
        stagger: 0.03,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.8 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.5 }),
      })
      flipState.current = null
    },
    { dependencies: [filter], scope: root },
  )

  // Cards reveal on scroll
  useGSAP(
    () => {
      const mm = gsap.matchMedia(root)
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>('[data-card]').forEach((card) => {
          gsap.from(card.querySelector('[data-card-frame]'), {
            clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut',
            scrollTrigger: { trigger: card, start: 'top 92%', once: true },
          })
          gsap.from(card.querySelector('img'), {
            scale: 1.4, duration: 2, ease: 'expo.out',
            scrollTrigger: { trigger: card, start: 'top 92%', once: true },
          })
        })
      })
    },
    { scope: root },
  )

  const visible = filter === 'all' ? projects : projects.filter((p) => p.projectType === filter)

  return (
    <div ref={root}>
      <div className="mb-14 flex flex-wrap gap-3" role="group" aria-label="Filter">
        {(['all', ...types] as Filter[]).map((t) => (
          <button
            key={t}
            onClick={() => choose(t)}
            aria-pressed={filter === t}
            className={`label rounded-full border px-5 py-2.5 transition-colors duration-500 ${
              filter === t ? 'border-brass bg-brass text-ink' : 'border-parchment/30 text-parchment hover:border-brass hover:text-cream'
            }`}
          >
            {dict.types[t]}
            <sup className="ml-1 opacity-60">{t === 'all' ? projects.length : projects.filter((p) => p.projectType === t).length}</sup>
          </button>
        ))}
      </div>

      <div className="grid gap-x-8 gap-y-20 md:grid-cols-2">
        {visible.map((p, i) => (
          <div key={p.slug} data-card data-flip-id={p.slug} className={i % 2 === 1 ? 'md:mt-40' : ''}>
            <TLink href={`/${locale}/projects/${p.slug}`} className="group block" data-cursor={dict.common.view}>
              <div data-transition-image data-card-frame className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src={p.cover.url}
                  alt={p.cover.alt ?? p.title}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-expo)] group-hover:scale-105"
                />
                <span className="absolute left-4 top-4 label text-cream mix-blend-difference">/{String(projects.indexOf(p) + 1).padStart(2, '0')}</span>
              </div>
              <div className="mt-5 flex items-baseline justify-between gap-6">
                <h2 className="font-display text-3xl text-cream transition-[font-style] md:text-4xl group-hover:italic">{p.title}</h2>
                <span className="label shrink-0 text-parchment/60">{dict.types[p.projectType]}</span>
              </div>
              {/* Spec line, like the EXIF caption of a film photo */}
              <p className="label mt-2 text-brass/80">
                {[p.location, p.year, p.area ? `${p.area} m²` : null].filter(Boolean).join('  ·  ')}
              </p>
            </TLink>
          </div>
        ))}
      </div>
    </div>
  )
}
