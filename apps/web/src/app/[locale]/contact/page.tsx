import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getSettings } from '@/lib/strapi'
import { ContactCards } from '@/components/contact/ContactCards'
import { DraftingDesk } from '@/components/contact/DraftingDesk'
import { DrawingMat } from '@/components/contact/DrawingMat'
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
  const settings = await getSettings(locale)

  return (
    <div className="relative isolate pt-32 lg:pt-28">
      <DrawingMat unit={dict.contact.form.metre} />
      <div className="px-5 md:px-10">
        <DraftingDesk locale={locale} dict={dict.contact} types={dict.types}>
          <p className="label mb-5 text-brass-light">{dict.contact.title}</p>
          <SplitReveal as="h1" by="words" intro className="font-display text-5xl leading-[0.95] text-cream md:text-7xl lg:text-[5.4vw]">
            {dict.home.ctaTitle}
          </SplitReveal>
        </DraftingDesk>
      </div>
      <ContactCards settings={settings} dict={dict.contact} />
    </div>
  )
}
