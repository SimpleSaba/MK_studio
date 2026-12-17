import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getSettings } from '@/lib/strapi'
import { ContactForm } from '@/components/ContactForm'
import { FadeUp } from '@/components/motion/Extras'
import { SplitReveal } from '@/components/motion/Reveal'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return { title: getDictionary(locale).contact.title, alternates: { canonical: `/${locale}/contact` } }
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)
  const s = await getSettings(locale)

  const rows = [
    { label: dict.contact.email, value: s.email, href: `mailto:${s.email}` },
    { label: dict.contact.phone, value: s.phone, href: `tel:${s.phone.replace(/\s/g, '')}` },
    { label: dict.contact.address, value: s.address, href: s.mapUrl ?? undefined },
    { label: dict.contact.hours, value: s.hours },
  ]

  return (
    <div className="px-5 pb-32 pt-40 md:px-10 md:pt-52">
      <p className="label mb-6 text-brass">{dict.contact.kicker}</p>
      <SplitReveal as="h1" by="chars" intro className="mb-24 font-display text-[16vw] leading-[0.85] text-cream md:text-[10vw]">
        {dict.contact.title}
      </SplitReveal>

      <div className="grid gap-20 md:grid-cols-12">
        <FadeUp className="md:col-span-5">
          {rows.map((r) => (
            <div key={r.label} className="border-b border-umber py-6">
              <p className="label mb-2 text-brass">{r.label}</p>
              {r.href ? (
                <a href={r.href} target={r.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="font-display text-2xl text-cream transition-colors hover:text-brass md:text-3xl">
                  {r.value}
                </a>
              ) : (
                <p className="font-display text-2xl text-cream md:text-3xl">{r.value}</p>
              )}
            </div>
          ))}
          <div className="flex gap-6 py-6">
            {s.social.map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="label text-parchment hover:text-brass">
                {l.label} ↗
              </a>
            ))}
          </div>
          {s.latitude && s.longitude ? (
            <iframe
              title="Map"
              className="mt-6 aspect-[4/3] w-full border border-umber grayscale sepia-[0.4] invert-[0.88]"
              loading="lazy"
              src={`https://maps.google.com/maps?q=${s.latitude},${s.longitude}&z=15&output=embed`}
            />
          ) : null}
        </FadeUp>
        <div className="md:col-span-6 md:col-start-7">
          <ContactForm dict={dict.contact.form} />
        </div>
      </div>
    </div>
  )
}
