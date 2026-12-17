'use client'
import Image from 'next/image'
import { useRef } from 'react'
import type { Project } from '@/lib/types'
import { gsap, MOTION_OK, useGSAP } from '../motion/gsap'
import { TLink } from '../motion/Transition'

/** The next project's photo grows from a small frame to full width as you reach the end of the page. */
export function NextProject({ project, href, label, viewLabel }: { project: Project; href: string; label: string; viewLabel: string }) {
  const root = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.fromTo(q('[data-next-frame]'), { clipPath: 'inset(22% 30% 22% 30%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true },
        })
        gsap.fromTo(q('[data-next-img]'), { scale: 1.4 }, {
          scale: 1, ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true },
        })
      })
    },
    { scope: root },
  )
  return (
    <div ref={root}>
      <TLink href={href} className="group relative block h-[100svh]" data-cursor={viewLabel}>
        <div data-transition-image data-next-frame className="absolute inset-0 overflow-hidden">
          <Image data-next-img src={project.cover.url} alt={project.cover.alt ?? project.title} fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-ink/40 transition-colors duration-700 group-hover:bg-ink/20" />
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="label mb-6 text-brass-light">{label} →</span>
          <span className="font-display text-[12vw] leading-[0.9] text-cream transition-[font-style] group-hover:italic md:text-[8vw]">{project.title}</span>
        </div>
      </TLink>
    </div>
  )
}
