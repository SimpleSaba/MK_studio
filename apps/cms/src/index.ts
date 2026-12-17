import fs from 'fs';
import path from 'path';
import type { Core } from '@strapi/strapi';

type Lang = 'en' | 'ka';
const LOCALES: { code: Lang; name: string }[] = [
  { code: 'ka', name: 'Georgian (ka)' },
  { code: 'en', name: 'English (en)' },
];

/** Make sure both site languages exist in Strapi. */
async function ensureLocales(strapi: Core.Strapi) {
  const locales = strapi.plugin('i18n').service('locales');
  const existing: { code: string }[] = await locales.find();
  for (const l of LOCALES) {
    if (!existing.some((e) => e.code === l.code)) {
      await locales.create({ code: l.code, name: l.name, isDefault: false });
      strapi.log.info(`[setup] Added locale ${l.code}`);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Demo content (SEED_DEMO=true). Runs only when there are no projects. */
/* ------------------------------------------------------------------ */

const SEED_DIR = path.join(process.cwd(), 'database', 'seed');
const uploaded = new Map<string, number>();

async function uploadImage(strapi: Core.Strapi, url: string, alt: string): Promise<number | null> {
  const file = path.basename(url);
  if (uploaded.has(file)) return uploaded.get(file)!;
  const filepath = path.join(SEED_DIR, 'images', file);
  if (!fs.existsSync(filepath)) return null;
  const [result] = await strapi
    .plugin('upload')
    .service('upload')
    .upload({
      data: { fileInfo: { name: file, alternativeText: alt } },
      files: { filepath, originalFilename: file, mimetype: 'image/jpeg', size: fs.statSync(filepath).size },
    });
  uploaded.set(file, result.id);
  return result.id;
}

async function seedDemo(strapi: Core.Strapi) {
  const count = await strapi.documents('api::project.project').count({});
  if (count > 0) {
    strapi.log.info('[seed] Projects already exist, skipping demo content.');
    return;
  }
  const demo = JSON.parse(fs.readFileSync(path.join(SEED_DIR, 'demo.json'), 'utf8'));
  const img = (m: { url: string; alt?: string }) => uploadImage(strapi, m.url, m.alt ?? '');
  strapi.log.info('[seed] Importing demo content…');

  // Projects: create in Georgian, then add the English version of the same document.
  for (let i = 0; i < demo.ka.projects.length; i++) {
    const ka = demo.ka.projects[i];
    const en = demo.en.projects[i];
    const shared = {
      slug: ka.slug,
      projectType: ka.projectType,
      year: ka.year,
      area: ka.area,
      services: ka.services.map((service: string) => ({ service })),
      featured: ka.featured,
      sortOrder: ka.sortOrder,
      coverImage: await img(ka.cover),
      gallery: (await Promise.all(ka.gallery.map(img))).filter(Boolean),
    };
    const localized = (p: any) => ({ title: p.title, location: p.location, shortDescription: p.shortDescription, description: p.description });
    const doc = await strapi.documents('api::project.project').create({
      locale: 'ka',
      status: 'published',
      data: { ...shared, ...localized(ka) } as any,
    });
    await strapi.documents('api::project.project').update({
      documentId: doc.documentId,
      locale: 'en',
      status: 'published',
      data: { ...shared, ...localized(en) } as any,
    });
  }

  // Single types
  for (const locale of ['ka', 'en'] as Lang[]) {
    const d = demo[locale];
    await strapi.documents('api::homepage.homepage').create({
      locale, status: 'published',
      data: {
        heroTitle: d.homepage.heroTitle,
        heroSubtitle: d.homepage.heroSubtitle,
        heroImage: await img(d.homepage.heroImage),
        statement: d.homepage.statement,
        services: d.homepage.services,
      } as any,
    });
    await strapi.documents('api::about.about').create({
      locale, status: 'published',
      data: {
        title: d.about.title,
        lead: d.about.lead,
        story: d.about.story,
        image: await img(d.about.image),
        approach: d.about.approach,
        team: d.about.team,
      } as any,
    });
    const s = d.settings;
    await strapi.documents('api::site-setting.site-setting').create({
      locale, status: 'published',
      data: {
        siteName: s.siteName, phone: s.phone, email: s.email, address: s.address, hours: s.hours,
        mapUrl: s.mapUrl, latitude: s.latitude, longitude: s.longitude, social: s.social,
        seoTitle: s.seoTitle, seoDescription: s.seoDescription, ogImage: await img(s.ogImage),
      } as any,
    });
  }
  strapi.log.info(`[seed] Done: ${demo.ka.projects.length} projects in ka + en, homepage, about, settings.`);
}

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await ensureLocales(strapi);
    if (process.env.SEED_DEMO === 'true') {
      try {
        await seedDemo(strapi);
      } catch (error) {
        strapi.log.error('[seed] Failed to import demo content');
        strapi.log.error(error);
      }
    }
  },
};
