import type { Dictionary } from '@/i18n/dictionaries'
import type { ProjectType } from '@/lib/types'
import { Magnetic } from '../motion/Extras'
import { SplitReveal } from '../motion/Reveal'
import { Sunlight } from '../motion/Sunlight'
import { TLink } from '../motion/Transition'

type Props = {
  locale: string
  dict: Dictionary
  kicker?: string
  /** Preselects this type in the contact form */
  projectType?: ProjectType
}

/** "Start a project" block: home, studio and project pages. */
export function Cta({ locale, dict, kicker = dict.home.ctaKicker, projectType }: Props) {
  return (
    <section className="relative overflow-hidden plaster px-5 py-32 text-center md:px-10 md:py-44">
      <Sunlight className="left-[8%]" />
      <div className="pointer-events-none absolute inset-6 border border-ink/20 md:inset-10" />
      {/* Centre line, open in the middle so it never crosses the text or the button */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-24 w-px bg-ink/25 md:h-32" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-24 w-px bg-ink/25 md:h-32" />
      <p className="label relative mb-8 text-umber">{kicker}</p>
      <SplitReveal as="h2" by="words" className="relative mx-auto max-w-5xl font-display text-[14vw] in-[:lang(ka)]:max-md:text-[13.5vw] leading-[0.95] text-umber md:text-[12vw] md:in-[:lang(ka)]:text-[11vw] lg:text-9xl lg:in-[:lang(ka)]:text-9xl">
        {dict.home.ctaTitle}
      </SplitReveal>
      <div className="relative mt-14 flex justify-center">
        <Magnetic strength={0.5}>
          <TLink
            href={`/${locale}/contact${projectType ? `?type=${projectType}` : ''}`}
            className="flex h-40 w-40 items-center justify-center rounded-full bg-umber p-6 text-center label text-cream transition-colors duration-500 hover:bg-ink md:h-48 md:w-48"
            data-cursor="·"
          >
            {dict.home.ctaButton}
          </TLink>
        </Magnetic>
      </div>
    </section>
  )
}
