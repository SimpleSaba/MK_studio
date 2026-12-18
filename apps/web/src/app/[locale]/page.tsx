import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getHomepage, getProjects, getSettings } from '@/lib/strapi'
import { siteUrl } from '@/lib/site'
import { Hero } from '@/components/home/Hero'
import { Featured } from '@/components/home/Featured'
import { Cta } from '@/components/home/Cta'
import { FadeUp, Marquee } from '@/components/motion/Extras'
import { RevealImage, ScrubText, SplitReveal } from '@/components/motion/Reveal'

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)
  const [home, projects, settings] = await Promise.all([getHomepage(locale), getProjects(locale), getSettings(locale)])
  const featured = projects.filter((p) => p.featured).slice(0, 8)
  const second = projects[1] ?? projects[0]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: settings.siteName,
    url: `${siteUrl}/${locale}`,
    telephone: settings.phone,
    email: settings.email,
    address: { '@type': 'PostalAddress', streetAddress: settings.address, addressLocality: 'Tbilisi', addressCountry: 'GE' },
    ...(settings.latitude && settings.longitude
      ? { geo: { '@type': 'GeoCoordinates', latitude: settings.latitude, longitude: settings.longitude } }
      : {}),
    sameAs: settings.social.map((s) => s.url),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Hero title={home.heroTitle} subtitle={home.heroSubtitle} image={home.heroImage} scrollLabel={dict.common.scroll} locale={locale} />

      {/* Statement */}
      {/* Text and image share one row on desktop, so there is no empty block under the text */}
      <section className="relative grid gap-12 px-5 py-16 md:grid-cols-12 md:items-start md:gap-x-8 md:gap-y-0 md:px-10 md:pb-10 md:pt-20">
        <div className="md:col-span-8">
          <span className="label mb-8 block text-brass">(01) — Studio</span>
          <ScrubText className="font-display text-4xl leading-[1.12] text-cream md:text-[3.6vw]">{home.statement}</ScrubText>
        </div>
        {second && (
          <RevealImage media={second.cover} sizes="(min-width: 768px) 25vw, 80vw" className="aspect-[3/4] w-3/4 md:col-span-3 md:col-start-10 md:w-full" parallax={16} direction="left" />
        )}
      </section>

      {featured.length > 0 && <Featured projects={featured} locale={locale} dict={dict} />}

      <Marquee items={projects.map((p) => p.title)} className="border-y border-umber bg-ink py-10 text-cream/90" />

      {/* Services */}
      <section className="px-5 py-32 md:px-10">
        <div className="mb-16 flex items-start gap-4 md:gap-8">
          <span className="label mt-2 shrink-0 text-brass md:mt-4">(02)</span>
          <SplitReveal as="h2" className="font-display text-6xl italic text-cream md:text-8xl">
            {dict.home.services}
          </SplitReveal>
        </div>
        <FadeUp className="grid gap-px bg-umber md:grid-cols-4">
          {home.services.map((s, i) => (
            <article key={s.title} className="group relative overflow-hidden bg-ink p-8 md:min-h-[340px]">
              <span className="absolute inset-0 origin-bottom scale-y-0 bg-espresso transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-y-100" />
              <div className="relative flex h-full flex-col justify-between gap-12">
                <span className="font-display text-6xl italic text-brass">{['I', 'II', 'III', 'IV', 'V', 'VI'][i]}</span>
                <div>
                  <h3 className="mb-3 font-display text-3xl text-cream">{s.title}</h3>
                  <p className="text-parchment/70">{s.text}</p>
                </div>
              </div>
            </article>
          ))}
        </FadeUp>
      </section>

      <Cta locale={locale} dict={dict} />
    </>
  )
}
