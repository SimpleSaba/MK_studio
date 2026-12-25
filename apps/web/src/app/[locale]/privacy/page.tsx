import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/config'
import { privacy } from '@/i18n/privacy'
import { getSettings } from '@/lib/strapi'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return { title: privacy[locale].title, description: privacy[locale].intro, alternates: { canonical: `/${locale}/privacy` } }
}

/** Calm on purpose: a page to read, without a background of its own. */
export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const text = privacy[locale]
  const settings = await getSettings(locale)

  return (
    <div className="px-5 pb-24 pt-36 md:px-10 md:pb-32 md:pt-44">
      <h1 className="font-display text-[7.6vw] leading-tight text-cream md:text-7xl">{text.title}</h1>
      <p className="mt-6 max-w-2xl text-lg text-parchment">{text.intro}</p>

      <div className="mt-14 border-t border-line md:mt-20">
        <section className="grid gap-4 border-b border-line py-8 md:grid-cols-[1fr_2fr] md:gap-10 md:py-10">
          <h2 className="font-display text-2xl leading-snug text-cream">{text.who}</h2>
          <div className="max-w-2xl text-parchment">
            <p>{settings.siteName}</p>
            <a href={`mailto:${settings.email}`} className="flex min-h-11 items-center underline underline-offset-4 [overflow-wrap:anywhere] hover:text-cream">{settings.email}</a>
            <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="flex min-h-11 items-center hover:text-cream">{settings.phone}</a>
          </div>
        </section>
        {text.sections.map((s) => (
          <section key={s.title} className="grid gap-4 border-b border-line py-8 md:grid-cols-[1fr_2fr] md:gap-10 md:py-10">
            <h2 className="font-display text-2xl leading-snug text-cream">{s.title}</h2>
            <div className="max-w-2xl space-y-4 leading-relaxed text-parchment">
              {s.text.map((p) => <p key={p}>{p}</p>)}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-8 text-sm text-parchment/80">{text.updated}</p>
    </div>
  )
}
