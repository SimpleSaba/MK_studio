'use client'
import { useLenis } from '../motion/SmoothScroll'
import { Magnetic } from '../motion/Extras'

export function BackToTop({ label }: { label: string }) {
  const lenis = useLenis()
  return (
    <Magnetic>
      <button
        onClick={() => (lenis ? lenis.scrollTo(0, { duration: 2.2 }) : window.scrollTo({ top: 0, behavior: 'smooth' }))}
        className="group label inline-flex min-h-11 items-center gap-3 text-cream transition-colors hover:text-brass-light"
      >
        {label}
        <span aria-hidden="true" className="grid size-9 place-items-center rounded-full border border-brass/60 transition-colors group-hover:bg-brass group-hover:text-ink">↑</span>
      </button>
    </Magnetic>
  )
}
