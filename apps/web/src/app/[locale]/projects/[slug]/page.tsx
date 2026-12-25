import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLocale, locales } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getProject, getProjects } from '@/lib/strapi'
import { ProjectCover } from '@/components/project/ProjectCover'
import { Gallery } from '@/components/project/Gallery'
import { NightWall } from '@/components/project/NightWall'
import { RoomCarousel } from '@/components/project/RoomCarousel'
import { RichText } from '@/components/project/RichText'
import { NextProject } from '@/components/project/NextProject'
import { Cta } from '@/components/home/Cta'
import { FadeUp } from '@/components/motion/Extras'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams() {
  const all = await Promise.all(locales.map(async (locale) => (await getProjects(locale)).map((p) => ({ locale, slug: p.slug }))))
  return all.flat()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const p = await getProject(locale, slug)
  if (!p) return {}
  const og = p.seo?.ogImage ?? p.cover
  return {
    title: p.seo?.metaTitle || p.title,
    description: p.seo?.metaDescription || p.shortDescription,
    alternates: {
      canonical: `/${locale}/projects/${slug}`,
      languages: { ka: `/ka/projects/${slug}`, en: `/en/projects/${slug}` },
    },
    openGraph: { type: 'article', images: [{ url: og.url, width: og.width, height: og.height, alt: og.alt ?? p.title }] },
  }
}

export default async function ProjectPage({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)
  const [project, all] = await Promise.all([getProject(locale, slug), getProjects(locale)])
  if (!project) notFound()

  const index = all.findIndex((p) => p.slug === slug)
  const next = all[(index + 1) % all.length]

  const specs = [
    { label: dict.specs.location, value: project.location },
    { label: dict.specs.year, value: project.year },
    { label: dict.specs.area, value: project.area ? `${project.area} ${dict.contact.form.sqm}` : null },
    { label: dict.specs.type, value: dict.types[project.projectType] },
    { label: dict.specs.services, value: project.services.map((s) => dict.serviceNames[s]).join(', ') },
  ].filter((s) => s.value)

  const viewerLabels = { close: dict.project.close, prev: dict.project.prev, next: dict.project.next }
  const roomLabels = {
    ...viewerLabels,
    photos: dict.project.photos,
    seeAll: dict.project.seeAll,
    more: dict.project.more,
    view: dict.common.view,
    drag: dict.common.drag,
  }

  return (
    <article>
      {/* The story and the rooms hang on a dark wall, lit by the colours of the photos.
          Lighter small text than on flat dark, so it stays readable in the light. */}
      <div className="relative isolate bg-ink [--color-brass:var(--color-brass-light)] [--color-parchment:#fff] [--color-umber:#6b5a4f]">
        <NightWall slug={project.slug} photos={[project.cover, ...project.rooms.map((r) => r.carousel[0])].filter(Boolean).map((m) => m.url)} />
        <ProjectCover
          cover={project.cover}
          title={project.title}
          kicker={`/${String(index + 1).padStart(2, '0')} — ${dict.types[project.projectType]}`}
          facts={[project.location, project.year, project.area ? `${project.area} ${dict.contact.form.sqm}` : null].filter(Boolean).map(String)}
        />

        <section className="grid gap-16 px-5 pb-16 pt-14 md:grid-cols-12 md:px-10 md:pb-24 md:pt-20">
          {/* Spec sheet, set like the EXIF block of a film photo */}
          <FadeUp className="md:col-span-4">
            {specs.map((s) => (
              <div key={s.label} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-umber py-4">
                <span className="label text-brass">{s.label}</span>
                <span className="ml-auto min-w-0 text-right font-display text-xl text-cream">{s.value}</span>
              </div>
            ))}
          </FadeUp>
          <div className="md:col-span-7 md:col-start-6">
            <h2 className="label mb-8 text-brass">{dict.project.story}</h2>
            <RichText blocks={project.description.length ? project.description : [{ type: 'paragraph', children: [{ type: 'text', text: project.shortDescription }] }]} />
          </div>
        </section>

        {project.rooms.length > 0 ? (
          <div>
            {project.rooms.map((room, i) => (
              <RoomCarousel
                key={`${room.type}-${i}`}
                number={i + 1}
                title={room.title ?? dict.roomTypes[room.type]}
                carousel={room.carousel}
                more={room.more}
                labels={roomLabels}
              />
            ))}
          </div>
        ) : (
          // Projects without rooms keep the editorial gallery
          <Gallery images={project.gallery} label={dict.project.gallery} viewLabel={dict.common.view} viewerLabels={viewerLabels} />
        )}
        {project.plans.length > 0 && (
          <Gallery images={project.plans} label={dict.project.plans} viewLabel={dict.common.view} viewerLabels={viewerLabels} />
        )}

      </div>

      <Cta locale={locale} dict={dict} kicker={dict.home.ctaSimilar} projectType={project.projectType} />

      {next && next.slug !== project.slug && (
        <NextProject
          project={next}
          href={`/${locale}/projects/${next.slug}`}
          label={dict.common.next}
          viewLabel={dict.common.view}
          all={{ href: `/${locale}/projects`, label: dict.common.allProjects }}
          meta={[`/${String(all.indexOf(next) + 1).padStart(2, '0')}`, dict.types[next.projectType], [next.location, next.year].filter(Boolean).join(', ')].filter(Boolean).join(' — ')}
        />
      )}
    </article>
  )
}
