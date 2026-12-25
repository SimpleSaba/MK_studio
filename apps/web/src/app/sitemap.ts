import type { MetadataRoute } from 'next'
import { locales } from '@/i18n/config'
import { getPeople, getProjects } from '@/lib/strapi'
import { siteUrl } from '@/lib/site'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['', '/projects', '/about', '/contact', '/privacy']
  const [projects, people] = await Promise.all([getProjects('ka'), getPeople('ka')])
  const entry = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${siteUrl}/ka${path}`,
    changeFrequency: 'monthly',
    priority,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${siteUrl}/${l}${path}`])) },
  })
  return [
    ...pages.map((p) => entry(p, p ? 0.8 : 1)),
    ...projects.map((p) => entry(`/projects/${p.slug}`, 0.7)),
    ...people.map((p) => entry(`/people/${p.slug}`, 0.5)),
  ]
}
