'use client'
import { useLenis } from '../motion/SmoothScroll'
import { Magnetic } from '../motion/Extras'

export function BackToTop({ label }: { label: string }) {
  const lenis = useLenis()
  return (
    <Magnetic>
      <button
        onClick={() => (lenis ? lenis.scrollTo(0, { duration: 2.2 }) : window.scrollTo({ top: 0, behavior: 'smooth' }))}
        className="flex h-28 w-28 p-3 items-center justify-center rounded-full border border-brass/60 text-center label text-cream transition-colors hover:bg-brass hover:text-ink"
      >
        ↑<br />
        {label}
      </button>
    </Magnetic>
  )
}
