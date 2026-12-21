import type { Dictionary } from '@/i18n/dictionaries'
import { Magnetic } from '../motion/Extras'
import { SplitReveal } from '../motion/Reveal'
import { TLink } from '../motion/Transition'

export function Cta({ locale, dict }: { locale: string; dict: Dictionary }) {
  return (
    <section className="relative overflow-hidden bg-oxblood px-5 py-32 text-center md:px-10 md:py-44">
      <div className="pointer-events-none absolute inset-6 border border-brass/30 md:inset-10" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-full w-px bg-brass/20" />
      <p className="label mb-8 text-brass-light">{dict.home.ctaKicker}</p>
      <SplitReveal as="h2" by="words" className="mx-auto max-w-5xl font-display text-6xl in-[:lang(ka)]:max-md:text-[15vw] leading-[0.95] text-cream md:text-9xl">
        {dict.home.ctaTitle}
      </SplitReveal>
      <div className="mt-14 flex justify-center">
        <Magnetic strength={0.5}>
          <TLink
            href={`/${locale}/contact`}
            className="flex h-40 w-40 items-center justify-center rounded-full bg-cream p-6 text-center label text-ink transition-colors duration-500 hover:bg-brass md:h-48 md:w-48"
            data-cursor="✦"
          >
            {dict.home.ctaButton}
          </TLink>
        </Magnetic>
      </div>
    </section>
  )
}
