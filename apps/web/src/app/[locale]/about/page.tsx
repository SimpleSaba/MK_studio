import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getAbout, getPeople } from '@/lib/strapi'
import { RichText } from '@/components/project/RichText'
import { RoomStory } from '@/components/about/RoomStory'
import { Cta } from '@/components/home/Cta'
import { Divider } from '@/components/home/Divider'
import { FadeUp } from '@/components/motion/Extras'
import { RevealImage, SplitReveal } from '@/components/motion/Reveal'
import { Sunlight } from '@/components/motion/Sunlight'
import { TLink } from '@/components/motion/Transition'
import { Portrait } from '@/components/person/Portrait'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const about = await getAbout(locale)
  return { title: getDictionary(locale).about.title, description: about.lead, alternates: { canonical: `/${locale}/about` } }
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)
  const [about, people] = await Promise.all([getAbout(locale), getPeople(locale)])

  return (
    <>
      {/* Evening, like the services on the homepage: dark walls, but with warm light from the street.
          Desktop: photo and text share the first screen. Smaller screens: title, then the photo right under it. */}
      <section className="plaster-night relative grid overflow-hidden gap-x-12 gap-y-10 px-5 pb-24 pt-28 md:grid-cols-12 md:px-10 md:pb-32 lg:grid-rows-[auto_1fr] lg:gap-y-12">
        <Sunlight tone="night" className="left-[10%] md:left-[45%]" />
        <div className="relative md:col-span-12 lg:col-span-6 lg:col-start-7">
          <p className="label mb-5 text-cream">{dict.about.title}</p>
          <SplitReveal as="h1" by="words" intro stagger={0.06} className="font-display text-5xl leading-none text-cream in-[:lang(ka)]:max-md:text-[11vw] md:text-[7vw] lg:text-[4.3vw]">
            {about.title}
          </SplitReveal>
        </div>
        {/* Wooden frame and paper mount, like the pictures on the homepage */}
        <div className="relative grid border-[6px] border-umber bg-cream p-2.5 shadow-[-20px_30px_44px_-10px_rgb(0_0_0/0.6)] md:border-8 md:p-4 aspect-[4/5] md:col-span-6 md:self-start lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:aspect-auto lg:self-stretch lg:min-h-[max(32rem,calc(100svh-9.5rem))]">
          <RevealImage media={about.image} sizes="(min-width: 768px) 50vw, 100vw" preload />
        </div>
        {/* Lighter small text than on flat dark, so it stays readable on the yellow light */}
        <div className="relative [--color-parchment:#fff] md:col-span-6 lg:col-start-7">
          <p className="mb-6 font-display text-2xl leading-snug text-cream xl:text-[1.75rem]">{about.lead}</p>
          <RichText blocks={about.story} lead={false} className="lg:space-y-4 lg:text-base xl:text-lg" />
        </div>
      </section>

      {about.approach.length > 0 && (
        <RoomStory title={dict.about.approach} steps={about.approach} dict={dict.about} />
      )}

      {/* The studio is its two founders, so each one gets half of the row */}
      {people.length > 0 && (
        <section className="plaster-night relative overflow-hidden px-5 py-24 md:px-10 md:py-32">
          {/* Softer and further left than in the intro, so it falls on the title and the portrait, not on the small text */}
          <Sunlight tone="night" className="-left-[14%] opacity-60" />
          <SplitReveal as="h2" className="relative mb-14 font-display text-6xl italic text-cream in-[:lang(ka)]:max-md:text-[9.5vw] md:mb-20 md:text-7xl lg:text-8xl">
            {dict.about.team}
          </SplitReveal>
          <FadeUp className="relative grid gap-x-10 gap-y-16 lg:grid-cols-2">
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
                    <p className="label mt-3 text-cream">{m.role}</p>
                  </div>
                  {m.quote && <p className="font-display text-xl italic leading-snug text-cream">{m.quote}</p>}
                  <span className="label self-start border-b border-brass/60 pb-1 text-cream transition-colors group-hover:border-brass-light group-hover:text-brass-light">
                    {dict.person.viewProfile} <span aria-hidden="true">→</span>
                  </span>
                </div>
              </TLink>
            ))}
          </FadeUp>
        </section>
      )}

      <Divider seal />
      <Cta locale={locale} dict={dict} />
    </>
  )
}
