'use client'
import Image from 'next/image'
import { useRef, useState } from 'react'
import type { Dictionary } from '@/i18n/dictionaries'
import type { Project } from '@/lib/types'
import { gsap, useGSAP } from '../motion/gsap'
import { TLink } from '../motion/Transition'

/** A typographic index of all works. Hovering a row shows its photo floating next to the cursor. */
export function ProjectIndex({ projects, locale, dict }: { projects: Project[]; locale: string; dict: Dictionary }) {
  const root = useRef<HTMLElement>(null)
  const float = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)

  useGSAP(
    (_, contextSafe) => {
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
      const xTo = gsap.quickTo(float.current, 'x', { duration: 0.7, ease: 'power3' })
      const yTo = gsap.quickTo(float.current, 'y', { duration: 0.7, ease: 'power3' })
      const rTo = gsap.quickTo(float.current, 'rotation', { duration: 0.9, ease: 'power3' })
      let lastX = 0
      const move = contextSafe!((e: PointerEvent) => {
        const r = root.current!.getBoundingClientRect()
        xTo(e.clientX - r.left)
        yTo(e.clientY - r.top)
        rTo(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.6))
        lastX = e.clientX
      })
      root.current!.addEventListener('pointermove', move)
      return () => root.current?.removeEventListener('pointermove', move)
    },
    { scope: root },
  )

  useGSAP(
    () => {
      gsap.to(float.current, { scale: active === null ? 0 : 1, opacity: active === null ? 0 : 1, duration: 0.6, ease: 'expo.out' })
      gsap.utils.toArray<HTMLElement>('[data-float-img]').forEach((el, i) => {
        gsap.to(el, { clipPath: i === active ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'expo.out' })
      })
    },
    { dependencies: [active], scope: root },
  )

  return (
    <section ref={root} className="relative bg-cream px-5 py-28 text-ink md:px-10" onPointerLeave={() => setActive(null)}>
      <div className="mb-14 flex items-end justify-between">
        <h2 className="font-display text-6xl italic md:text-8xl">{dict.home.index}</h2>
        <span className="label text-umber/70">{String(projects.length).padStart(2, '0')} {dict.projects.count}</span>
      </div>

      <ul className="border-t border-ink/25">
        {projects.map((p, i) => (
          <li key={p.slug} className="border-b border-ink/25" onPointerEnter={() => setActive(i)}>
            <TLink href={`/${locale}/projects/${p.slug}`} className="group grid grid-cols-12 items-baseline gap-4 py-6 md:py-8" data-cursor={dict.common.view}>
              <span className="label col-span-2 text-umber/60 md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
              <span className="col-span-10 font-display text-3xl leading-none transition-[transform,color] duration-700 ease-[var(--ease-expo)] group-hover:translate-x-4 group-hover:italic group-hover:text-oxblood md:col-span-6 md:text-6xl">
                {p.title}
              </span>
              <span className="label col-span-6 col-start-3 text-umber/70 md:col-span-2 md:col-start-auto">{dict.types[p.projectType]}</span>
              <span className="label col-span-2 text-umber/70 md:col-span-2">{p.location}</span>
              <span className="label col-span-2 text-right text-umber/70 md:col-span-1">{p.year}</span>
            </TLink>
          </li>
        ))}
      </ul>

      <div ref={float} className="pointer-events-none absolute left-0 top-0 z-10 hidden h-[300px] w-[240px] -translate-x-1/2 -translate-y-1/2 scale-0 overflow-hidden opacity-0 [@media(hover:hover)]:block">
        {projects.map((p) => (
          <div key={p.slug} data-float-img className="absolute inset-0" style={{ clipPath: 'inset(0% 0% 100% 0%)' }}>
            <Image src={p.cover.url} alt="" fill sizes="240px" className="object-cover" />
          </div>
        ))}
      </div>
    </section>
  )
}
