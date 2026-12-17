'use client'
import { useParams } from 'next/navigation'
import { getDictionary } from '@/i18n/dictionaries'
import { isLocale } from '@/i18n/config'
import { TLink } from '@/components/motion/Transition'

export default function NotFound() {
  const params = useParams<{ locale: string }>()
  const locale = params?.locale && isLocale(params.locale) ? params.locale : 'ka'
  const dict = getDictionary(locale)
  return (
    <section className="flex min-h-[100svh] flex-col items-center justify-center px-5 text-center">
      <p className="font-display text-[34vw] italic leading-none text-brass/90 md:text-[22vw]">404</p>
      <h1 className="font-display text-4xl text-cream md:text-6xl">{dict.notFound.title}</h1>
      <p className="mt-4 text-parchment/70">{dict.notFound.text}</p>
      <TLink href={`/${locale}/projects`} className="label mt-10 rounded-full border border-brass px-6 py-3 text-cream hover:bg-brass hover:text-ink">
        {dict.notFound.back}
      </TLink>
    </section>
  )
}
