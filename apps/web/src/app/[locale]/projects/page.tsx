import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getProjects } from '@/lib/strapi'
import { ProjectGrid } from '@/components/project/ProjectGrid'
import { Terrain } from '@/components/project/Terrain'
import { SplitReveal } from '@/components/motion/Reveal'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const dict = getDictionary(locale)
  return {
    title: dict.projects.title,
    description: dict.projects.intro,
    alternates: { canonical: `/${locale}/projects`, languages: { ka: '/ka/projects', en: '/en/projects' } },
  }
}

export default async function ProjectsPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)
  const projects = await getProjects(locale)

  return (
    <div className="relative isolate px-5 pb-32 pt-40 md:px-10 md:pt-52">
      <Terrain />
      <div className="mb-20 grid gap-8 md:grid-cols-12 md:items-end">
        <SplitReveal as="h1" by="chars" intro className="font-display text-[18vw] in-[:lang(ka)]:max-md:text-[15.5vw] leading-none tracking-[-0.02em] text-cream md:col-span-8 md:text-[11vw] md:in-[:lang(ka)]:text-[8.5vw] lg:in-[:lang(ka)]:text-[9.5vw]">
          {dict.projects.title}
        </SplitReveal>
        <div className="md:col-span-4">
          <p className="label mb-4 text-brass">({String(projects.length).padStart(2, '0')}) {dict.projects.count}</p>
          <p className="max-w-sm text-lg text-parchment/80">{dict.projects.intro}</p>
        </div>
      </div>
      <ProjectGrid projects={projects} locale={locale} dict={dict} />
    </div>
  )
}
