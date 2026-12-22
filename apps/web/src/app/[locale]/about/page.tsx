import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getAbout } from '@/lib/strapi'
import { RichText } from '@/components/project/RichText'
import { Cta } from '@/components/home/Cta'
import { FadeUp } from '@/components/motion/Extras'
import { RevealImage, SplitReveal } from '@/components/motion/Reveal'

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
  const about = await getAbout(locale)

  return (
    <>
      <section className="px-5 pb-20 pt-40 md:px-10 md:pt-52">
        <p className="label mb-8 text-brass">{dict.about.title}</p>
        <SplitReveal as="h1" by="words" intro stagger={0.06} className="max-w-6xl font-display text-6xl in-[:lang(ka)]:max-md:text-[12.5vw] leading-[0.95] text-cream md:text-[7vw]">
          {about.title}
        </SplitReveal>
      </section>

      <section className="grid gap-12 px-5 pb-32 md:grid-cols-12 md:px-10">
        <RevealImage media={about.image} sizes="(min-width: 768px) 50vw, 100vw" preload className="aspect-[4/5] md:col-span-6" parallax={20} />
        <div className="md:col-span-5 md:col-start-8 md:pt-32">
          <p className="mb-10 font-display text-2xl leading-snug text-cream md:text-3xl">{about.lead}</p>
          <RichText blocks={about.story} className="[&>p:first-child]:font-sans [&>p:first-child]:text-lg [&>p:first-child]:text-parchment/85" />
        </div>
      </section>

      {/* Approach */}
      <section className="bg-cream px-5 py-32 text-ink md:px-10">
        <SplitReveal as="h2" className="mb-20 font-display text-6xl italic md:text-8xl">
          {dict.about.approach}
        </SplitReveal>
        <FadeUp className="grid gap-12 md:grid-cols-4">
          {about.approach.map((s, i) => (
            <div key={s.title} className="border-t border-ink/30 pt-6">
              <span className="font-display text-5xl italic text-oxblood">{roman[i]}</span>
              <h3 className="mb-3 mt-8 font-display text-3xl">{s.title}</h3>
              <p className="text-umber">{s.text}</p>
            </div>
          ))}
        </FadeUp>
      </section>

      {/* Team */}
      <section className="px-5 py-32 md:px-10">
        <p className="label mb-12 text-brass">{dict.about.team}</p>
        <FadeUp className="grid grid-cols-2 gap-x-6 gap-y-14 md:grid-cols-4">
          {about.team.map((m) => (
            <div key={m.name} className="group">
              <div className="relative mb-5 aspect-[3/4] overflow-hidden bg-espresso">
                {m.photo ? (
                  <Image src={m.photo.url} alt={m.name} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover grayscale transition duration-700 group-hover:grayscale-0" />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center font-display text-7xl italic text-brass/80">
                    {m.name.split(' ').map((w) => w[0]).join('')}
                  </span>
                )}
                <span className="absolute inset-3 border border-brass/30" />
              </div>
              <h3 className="font-display text-2xl text-cream">{m.name}</h3>
              <p className="label mt-1 text-parchment/80">{m.role}</p>
            </div>
          ))}
        </FadeUp>
      </section>

      <Cta locale={locale} dict={dict} />
    </>
  )
}
