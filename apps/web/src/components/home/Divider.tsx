'use client'
import { useRef } from 'react'
import { gsap, MOTION_OK, useGSAP } from '../motion/gsap'

/**
 * A thin line between two sections. It draws itself from the middle star outwards.
 * With `seal`, for an edge between a dark and a light wall, the star sits on a round brown seal.
 */
export function Divider({ seal }: { seal?: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 85%', once: true } })
          .fromTo(q('[data-star]'), { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.9 })
          .fromTo(q('[data-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: 'expo.inOut' }, 0.1)
      })
    },
    { scope: root },
  )
  const line = seal ? 'bg-brass/60' : 'bg-umber/60'
  return (
    // No height of its own: it sits exactly on the edge between the sections
    <div ref={root} aria-hidden="true" className="relative z-10 mx-5 h-0 md:mx-10">
      <div className={`absolute inset-x-0 top-0 flex -translate-y-1/2 items-center text-umber ${seal ? '' : 'gap-4 md:gap-6'}`}>
        <span data-rule className={`h-px flex-1 origin-right ${line}`} />
        <span data-star className={`text-xl leading-none md:text-2xl ${seal ? 'grid size-14 place-items-center rounded-full border border-brass/60 bg-umber text-brass-light md:size-16' : ''}`}>✦</span>
        <span data-rule className={`h-px flex-1 origin-left ${line}`} />
      </div>
    </div>
  )
}
