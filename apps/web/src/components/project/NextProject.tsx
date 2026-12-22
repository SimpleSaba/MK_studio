'use client'
import Image from 'next/image'
import { useRef } from 'react'
import type { Project } from '@/lib/types'
import { gsap, MOTION_OK, useGSAP } from '../motion/gsap'
import { Magnetic } from '../motion/Extras'
import { TLink } from '../motion/Transition'

type Props = {
  project: Project
  href: string
  label: string
  viewLabel: string
  /** e.g. "/02 — House · Tbilisi, 2024" */
  meta: string
  /** Way back to the full list */
  all: { href: string; label: string }
}

/**
 * End of a project page: a brass rule and a "Next project →" heading mark a new section,
 * then the next project's photo sits in a rounded frame (like a mounted print) and opens up as you scroll.
 */
export function NextProject({ project, href, label, viewLabel, meta, all }: Props) {
  const root = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.fromTo(q('[data-next-rule]'), { scaleX: 0 }, {
          scaleX: 1, duration: 1.6, ease: 'expo.inOut',
          scrollTrigger: { trigger: root.current, start: 'top 85%', once: true },
        })
        const scrub = { trigger: q('[data-next-mount]')[0], start: 'top bottom', end: 'center center', scrub: true }
        gsap.fromTo(q('[data-next-frame]'), { clipPath: 'inset(10% 16% 10% 16% round 20px)' }, {
          clipPath: 'inset(0% 0% 0% 0% round 20px)', ease: 'none', scrollTrigger: scrub,
        })
        gsap.fromTo(q('[data-next-img]'), { scale: 1.35 }, { scale: 1, ease: 'none', scrollTrigger: scrub })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="px-5 pb-6 pt-20 md:px-10 md:pb-10 md:pt-32">
      <span data-next-rule className="block h-px origin-left bg-brass/60" />

      {/* Section heading */}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 py-8 md:py-10">
        <TLink href={href} className="group flex items-center gap-4 md:gap-6">
          <span className="font-display text-4xl italic leading-none text-cream md:text-7xl">{label}</span>
          <Magnetic>
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-brass text-xl text-brass transition-colors duration-500 group-hover:bg-brass group-hover:text-ink md:h-16 md:w-16 md:text-2xl">
              →
            </span>
          </Magnetic>
        </TLink>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
          <span className="label text-parchment/85">{meta}</span>
          <TLink href={all.href} className="label inline-flex min-h-11 items-center border-b border-brass/60 text-cream transition-colors hover:border-brass-light hover:text-brass-light">
            {all.label}
          </TLink>
        </div>
      </div>

      {/* Mounted photo: thin brass mount around a rounded image */}
      <TLink href={href} data-next-mount className="group block rounded-[28px] border border-brass/35 p-2 md:p-3" data-cursor={viewLabel}>
        <div data-transition-image data-next-frame className="relative h-[62svh] overflow-hidden rounded-[20px] md:h-[78svh]">
          <Image
            data-next-img
            src={project.cover.url}
            alt={project.cover.alt ?? project.title}
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-ink/40 transition-colors duration-700 group-hover:bg-ink/20" />
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
            <span className="font-display text-[12vw] leading-[0.95] text-cream transition-[font-style] group-hover:italic md:text-[7vw]">
              {project.title}
            </span>
          </div>
        </div>
      </TLink>
    </section>
  )
}
