import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLocale, locales } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { siteUrl } from '@/lib/site'
import { getPeople, getPerson } from '@/lib/strapi'
import { Cta } from '@/components/home/Cta'
import { FadeUp } from '@/components/motion/Extras'
import { SplitReveal } from '@/components/motion/Reveal'
import { TLink } from '@/components/motion/Transition'
import { Enfilade } from '@/components/person/Enfilade'
import { Portrait } from '@/components/person/Portrait'
import { RichText } from '@/components/project/RichText'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams() {
  const all = await Promise.all(locales.map(async (locale) => (await getPeople(locale)).map((p) => ({ locale, slug: p.slug }))))
  return all.flat()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const person = await getPerson(locale, slug)
  if (!person) return {}
  const { photo } = person
  return {
    title: [person.name, person.role].filter(Boolean).join(', '),
    description: person.quote || undefined,
    alternates: {
      canonical: `/${locale}/people/${slug}`,
      languages: { ka: `/ka/people/${slug}`, en: `/en/people/${slug}` },
    },
    ...(photo && { openGraph: { type: 'profile', images: [{ url: photo.url, width: photo.width, height: photo.height, alt: photo.alt || person.name }] } }),
  }
}

export default async function PersonPage({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)
  const people = await getPeople(locale)
  const index = people.findIndex((p) => p.slug === slug)
  if (index === -1) notFound()
  const person = people[index]
  const next = people[(index + 1) % people.length]

  const specs = [
    { label: dict.person.focus, value: person.focus },
    { label: dict.person.joined, value: person.joinedYear },
    { label: dict.person.education, value: person.education },
    { label: dict.person.languages, value: person.languages },
  ].filter((s) => s.value)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: person.name,
      jobTitle: person.role || undefined,
      url: `${siteUrl}/${locale}/people/${slug}`,
      image: person.photo ? new URL(person.photo.url, siteUrl).href : undefined,
      worksFor: { '@type': 'Organization', name: 'MK Studio', url: siteUrl },
    },
  }

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      {/* Lighter small text than on flat dark, so it stays readable in the lit rooms */}
      <div className="relative isolate bg-espresso [--color-brass:var(--color-brass-light)] [--color-parchment:#fff]">
        <Enfilade index={index} next={people.indexOf(next)} />
        <section className="grid gap-10 px-5 pb-20 pt-28 md:grid-cols-12 md:gap-12 md:px-10 md:pb-24">
          <Portrait
            person={person}
            sizes="(min-width: 768px) 33vw, 100vw"
            className="aspect-[4/5] shadow-[0_30px_60px_-15px_rgb(0_0_0/0.65)] md:col-span-4 md:aspect-[3/4] md:self-start lg:aspect-auto lg:min-h-[max(30rem,76svh)] lg:self-stretch"
            initialsClassName="text-[40vw] md:text-[13vw]"
            preload
          />
          {/* As tall as the portrait: name at the top, facts at the bottom */}
          <div className="flex flex-col justify-between gap-12 md:col-span-8">
            <div>
              <TLink href={`/${locale}/about`} className="label mb-4 inline-flex min-h-11 items-center gap-3 text-brass transition-colors hover:text-brass-light md:-mt-3">
                <span aria-hidden="true">←</span> {dict.about.title}
              </TLink>
              <SplitReveal as="h1" by="words" intro stagger={0.06} className="font-display text-6xl leading-[0.95] text-cream in-[:lang(ka)]:max-md:text-[14vw] md:text-[9.5vw]">
                {person.name}
              </SplitReveal>
              {person.role && <p className="label mt-4 text-parchment/85">{person.role}</p>}
            </div>
            {person.quote && (
              <blockquote className="border-l border-brass pl-6 font-display text-2xl italic leading-snug text-cream md:text-4xl">
                {person.quote}
              </blockquote>
            )}
            {specs.length > 0 && (
              <dl className="grid grid-cols-2 gap-x-6 gap-y-6 md:gap-x-12">
                {specs.map((s) => (
                  <div key={s.label} className="border-t border-brass/30 pt-3">
                    <dt className="label text-brass">{s.label}</dt>
                    <dd className="mt-1 font-display text-xl text-cream">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>

        {person.bio.length > 0 && (
          <section className="grid gap-x-12 gap-y-8 px-5 pb-24 md:grid-cols-12 md:px-10 md:pb-28">
            <h2 className="label text-brass md:col-span-4 md:pt-3">{dict.person.bio}</h2>
            <RichText blocks={person.bio} className="md:col-span-8" />
          </section>
        )}

        {person.achievements.length > 0 && (
          <section className="plaster [--color-brass:#bfa68f] px-5 py-20 md:px-10 md:py-24">
            <SplitReveal as="h2" className="mb-10 font-display text-5xl italic in-[:lang(ka)]:max-md:text-[12vw] md:mb-14 md:text-8xl">
              {dict.person.achievements}
            </SplitReveal>
            <FadeUp>
              {person.achievements.map((a, i) => (
                <div key={i} className="grid gap-x-6 gap-y-3 border-t border-ink/30 py-8 md:grid-cols-12 md:items-baseline">
                  <p className="font-display text-3xl italic text-oxblood md:col-span-2 md:text-4xl">{a.year}</p>
                  <div className="md:col-span-7">
                    <h3 className="font-display text-2xl leading-snug md:text-3xl">
                      {a.url ? (
                        <a href={a.url} target="_blank" rel="noopener noreferrer" className="underline decoration-brass underline-offset-4 transition-colors hover:text-oxblood">
                          {a.title} <span aria-hidden="true">↗</span>
                        </a>
                      ) : (
                        a.title
                      )}
                    </h3>
                    {a.organisation && <p className="mt-2 text-umber">{a.organisation}</p>}
                  </div>
                  <p className="label text-umber md:col-span-3 md:text-right">{dict.person.achievementTypes[a.type]}</p>
                </div>
              ))}
            </FadeUp>
          </section>
        )}

        {next.slug !== person.slug && (
          <section className="px-5 py-16 md:px-10 md:py-20">
            <TLink href={`/${locale}/people/${next.slug}`} className="group flex items-center gap-6 md:gap-12">
              <Portrait person={next} sizes="(min-width: 768px) 176px, 112px" className="aspect-[3/4] w-28 shrink-0 md:w-44" initialsClassName="text-4xl md:text-6xl" />
              <span className="min-w-0">
                <span className="label block text-brass">{dict.person.next}</span>
                <span className="mt-3 block font-display text-4xl leading-tight text-cream transition-colors duration-500 group-hover:text-brass-light md:text-7xl">{next.name}</span>
                {next.role && <span className="label mt-3 block text-parchment/85">{next.role}</span>}
              </span>
              <span aria-hidden="true" className="ml-auto hidden h-16 w-16 shrink-0 items-center justify-center rounded-full border border-brass text-2xl text-brass transition-colors duration-500 group-hover:bg-brass group-hover:text-ink md:flex">
                →
              </span>
            </TLink>
          </section>
        )}

      </div>

      <Cta locale={locale} dict={dict} />
    </article>
  )
}
