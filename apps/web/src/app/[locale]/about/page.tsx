import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getAbout, getPeople } from '@/lib/strapi'
import { RichText } from '@/components/project/RichText'
import { Cta } from '@/components/home/Cta'
import { FadeUp } from '@/components/motion/Extras'
import { RevealImage, SplitReveal } from '@/components/motion/Reveal'
import { TLink } from '@/components/motion/Transition'
import { Portrait } from '@/components/person/Portrait'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const about = await getAbout(locale)
  return { title: getDictionary(locale).about.title, description: about.lead, alternates: { canonical: `/${locale}/about` } }
}

const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

export default async function AboutPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)
  const [about, people] = await Promise.all([getAbout(locale), getPeople(locale)])

  return (
    <>
      <section className="px-5 pb-20 pt-40 md:px-10 md:pt-52">
        <p className="label mb-8 text-brass">{dict.about.title}</p>
        <SplitReveal as="h1" by="words" intro stagger={0.06} className="font-display text-6xl md:max-w-[80vw] in-[:lang(ka)]:max-md:text-[12.5vw] leading-[0.95] text-cream md:text-[7vw]">
          {about.title}
        </SplitReveal>
      </section>

      <section className="grid gap-12 px-5 pb-32 md:grid-cols-12 md:px-10">
        <RevealImage media={about.image} sizes="(min-width: 768px) 50vw, 100vw" preload className="aspect-[4/5] md:col-span-6 lg:aspect-square" parallax={20} />
        {/* Stays beside the tall photo while it scrolls past, so there is no empty column under the text */}
        <div className="md:sticky md:top-28 md:col-span-6 md:self-start lg:col-span-5 lg:col-start-8">
          <p className="mb-10 font-display text-2xl leading-snug text-cream md:text-3xl">{about.lead}</p>
          <RichText blocks={about.story} lead={false} />
        </div>
      </section>

      {/* Approach */}
      <section className="plaster px-5 py-32 md:px-10">
        <SplitReveal as="h2" className="mb-20 font-display text-6xl italic md:text-8xl">
          {dict.about.approach}
        </SplitReveal>
        <FadeUp className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {about.approach.map((s, i) => (
            <div key={s.title} className="border-t border-ink/30 pt-6">
              <span className="font-display text-5xl italic text-oxblood">{roman[i]}</span>
              <h3 className="mb-3 mt-8 font-display text-3xl">{s.title}</h3>
              {/* Keeps "3D-ში" on one line */}
              <p className="text-umber">{s.text.replace(/(\d\w*)-(?=\S)/g, '$1-\u2060')}</p>
            </div>
          ))}
        </FadeUp>
      </section>

      {/* The studio is its two founders, so each one gets half of the row */}
      {people.length > 0 && (
        <section className="px-5 py-24 md:px-10 md:py-32">
          <SplitReveal as="h2" className="mb-14 font-display text-6xl italic text-cream in-[:lang(ka)]:max-md:text-[9.5vw] md:mb-20 md:text-7xl lg:text-8xl">
            {dict.about.team}
          </SplitReveal>
          <FadeUp className="grid gap-x-10 gap-y-16 lg:grid-cols-2">
            {people.map((m) => (
              <TLink key={m.slug} href={`/${locale}/people/${m.slug}`} className="group grid gap-6 sm:grid-cols-2 md:gap-8" data-cursor={dict.common.view}>
                <Portrait
                  person={m}
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="aspect-[4/5]"
                  initialsClassName="text-8xl"
                  imageClassName="grayscale transition duration-700 group-hover:grayscale-0"
                />
                <div className="flex flex-col justify-between gap-6 border-t border-brass/40 pt-5">
                  <div>
                    <h3 className="font-display text-4xl leading-tight text-cream transition-colors duration-500 group-hover:text-brass-light md:text-5xl lg:text-4xl xl:text-5xl">{m.name}</h3>
                    <p className="label mt-3 text-brass-light">{m.role}</p>
                  </div>
                  {m.quote && <p className="font-display text-xl italic leading-snug text-parchment">{m.quote}</p>}
                  <span className="label self-start border-b border-brass/60 pb-1 text-cream transition-colors group-hover:border-brass-light group-hover:text-brass-light">
                    {dict.person.viewProfile} <span aria-hidden="true">→</span>
                  </span>
                </div>
              </TLink>
            ))}
          </FadeUp>
        </section>
      )}

      <Cta locale={locale} dict={dict} />
    </>
  )
}
