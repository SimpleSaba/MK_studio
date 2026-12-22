import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getHomepage, getProjects, getSettings } from '@/lib/strapi'
import { siteUrl } from '@/lib/site'
import { Hero } from '@/components/home/Hero'
import { Featured } from '@/components/home/Featured'
import { Cta } from '@/components/home/Cta'
import { Divider } from '@/components/home/Divider'
import { Room } from '@/components/home/Room'
import { Services } from '@/components/home/Services'
import { RevealImage, ScrubText } from '@/components/motion/Reveal'
import { Sunlight } from '@/components/motion/Sunlight'

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)
  const [home, projects, settings] = await Promise.all([getHomepage(locale), getProjects(locale), getSettings(locale)])
  const featured = projects.filter((p) => p.featured).slice(0, 8)
  const second = projects[1] ?? projects[0]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.siteName,
    url: `${siteUrl}/${locale}`,
    telephone: settings.phone,
    email: settings.email,
    // No street address or map position: the studio has no office to visit
    address: { '@type': 'PostalAddress', addressLocality: 'Tbilisi', addressCountry: 'GE' },
    sameAs: settings.social.map((s) => s.url),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Hero title={home.heroTitle} subtitle={home.heroSubtitle} image={home.heroImage} scrollLabel={dict.common.scroll} projectsLabel={dict.common.seeAll} locale={locale} />

      {/* Statement */}
      {/* Text and image share one row on desktop, so there is no empty block under the text */}
      <section className="plaster relative grid overflow-hidden gap-12 px-5 py-20 md:grid-cols-12 md:items-start md:gap-x-8 md:gap-y-0 md:px-10 md:py-28">
        <Sunlight />
        <div className="relative md:col-span-8">
          <span className="label mb-8 block text-umber">(01) — {dict.nav.about}</span>
          <ScrubText className="font-display text-4xl leading-[1.12] text-umber md:text-[3.6vw]">{home.statement}</ScrubText>
        </div>
        {second && (
          <RevealImage media={second.cover} sizes="(min-width: 768px) 25vw, 80vw" className="aspect-[3/4] w-3/4 md:col-span-3 md:col-start-10 md:w-full" parallax={16} direction="left" />
        )}
      </section>

      <Divider />
      {featured.length > 0 && <Featured projects={featured} locale={locale} dict={dict} />}

      {/* An AI-made mood image is used until the team uploads a room photo. Its right side has no MK letters to cut. */}
      <Room image={home.roomImage ?? { url: '/images/room.jpg', width: 2560, height: 1440, alt: '' }} names={projects.map((p) => p.title)} focus={home.roomImage ? 'center' : 'right'} />

      {/* Evening: a dark room with yellow light from the street */}
      <div className="plaster-night relative overflow-clip">
        <Sunlight held="scroll" tone="night" className="left-[10%] md:left-[31%]" />
        <Services title={dict.home.services} services={home.services} unit={dict.contact.form.metre} />
      </div>

      <Divider seal />
      <Cta locale={locale} dict={dict} />
    </>
  )
}
