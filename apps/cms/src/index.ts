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
/* Demo content (SEED_DEMO=true). Runs only when there are no projects (plus a rooms backfill, see below). */
/* ------------------------------------------------------------------ */

const SEED_DIR = path.join(process.cwd(), 'database', 'seed');
const uploaded = new Map<string, number>();

async function uploadImage(strapi: Core.Strapi, url: string, alt: string): Promise<number | null> {
  const file = path.basename(url);
  if (uploaded.has(file)) return uploaded.get(file)!;
  const filepath = path.join(SEED_DIR, 'images', file);
  if (!fs.existsSync(filepath)) return null;
  // Reuse a file uploaded by an earlier seed run, so the media library gets no duplicates
  const existing = await strapi.db.query('plugin::upload.file').findOne({ where: { name: file } });
  if (existing) {
    uploaded.set(file, existing.id);
    return existing.id;
  }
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

/**
 * Demo rooms for a project, built from the demo images of all projects
 * (there are only 4 images per project, so rooms borrow from the others).
 */
const ROOM_SETS: Record<string, string[]> = {
  house: ['living_room', 'kitchen', 'bedroom'],
  apartment: ['living_room', 'bedroom', 'bathroom'],
  interior: ['living_room', 'dining_room', 'bathroom'],
  commercial: ['dining_room', 'terrace'],
};
function demoRooms(projects: { slug: string; projectType: string }[], index: number) {
  const pool = projects.flatMap((p) => ['cover', '1', '2', '3'].map((n) => `/images/projects/${p.slug}-${n}.jpg`));
  const types = ROOM_SETS[projects[index].projectType] ?? ROOM_SETS.house;
  let cursor = index * 4;
  const take = (n: number) => Array.from({ length: n }, () => pool[cursor++ % pool.length]);
  return types.map((roomType, r) => ({ roomType, carousel: take(5), more: take(4 + r * 3) }));
}

/**
 * For databases seeded before rooms existed: give demo projects that have no rooms
 * their demo rooms. Projects that already have rooms, or are not demo projects, are not touched.
 */
async function backfillDemoRooms(strapi: Core.Strapi) {
  const demo = JSON.parse(fs.readFileSync(path.join(SEED_DIR, 'demo.json'), 'utf8'));
  const img = (url: string) => uploadImage(strapi, url, '');
  const projects = await strapi.documents('api::project.project').findMany({
    locale: 'ka',
    status: 'published',
    populate: { rooms: true },
  } as any);
  let filled = 0;
  for (const project of projects as any[]) {
    if (project.rooms?.length) continue;
    const index = demo.ka.projects.findIndex((p: { slug: string }) => p.slug === project.slug);
    if (index === -1) continue;
    const rooms = await Promise.all(
      demoRooms(demo.ka.projects, index).map(async (room) => ({
        roomType: room.roomType,
        carouselImages: (await Promise.all(room.carousel.map(img))).filter(Boolean),
        moreImages: (await Promise.all(room.more.map(img))).filter(Boolean),
      })),
    );
    // rooms are shared by both languages, but each locale is saved and published
    for (const locale of ['ka', 'en']) {
      await strapi.documents('api::project.project').update({
        documentId: project.documentId,
        locale,
        status: 'published',
        data: { rooms } as any,
      });
    }
    filled++;
  }
  if (filled) strapi.log.info(`[seed] Added demo rooms to ${filled} existing projects.`);
}

/** Demo team. Checked separately from projects, so databases seeded before people existed get them too. */
async function seedPeople(strapi: Core.Strapi) {
  if ((await strapi.documents('api::person.person').count({})) > 0) return;
  const demo = JSON.parse(fs.readFileSync(path.join(SEED_DIR, 'demo.json'), 'utf8'));
  // Only the fields of the content type: the demo file also has the website's empty photo and url values
  const data = (person: any) => ({
    name: person.name,
    slug: person.slug,
    role: person.role,
    quote: person.quote,
    bio: person.bio,
    focus: person.focus,
    joinedYear: person.joinedYear,
    education: person.education,
    languages: person.languages,
    sortOrder: person.sortOrder,
    achievements: person.achievements.map((a: any) => ({ type: a.type, year: a.year, title: a.title, organisation: a.organisation })),
  });
  for (let i = 0; i < demo.ka.people.length; i++) {
    const doc = await strapi.documents('api::person.person').create({
      locale: 'ka',
      status: 'published',
      data: data(demo.ka.people[i]) as any,
    });
    await strapi.documents('api::person.person').update({
      documentId: doc.documentId,
      locale: 'en',
      status: 'published',
      data: data(demo.en.people[i]) as any,
    });
  }
  strapi.log.info(`[seed] Added ${demo.ka.people.length} demo people.`);
}

async function seedDemo(strapi: Core.Strapi) {
  const count = await strapi.documents('api::project.project').count({});
  if (count > 0) {
    strapi.log.info('[seed] Projects already exist, skipping demo content.');
    await backfillDemoRooms(strapi);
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
      rooms: await Promise.all(
        demoRooms(demo.ka.projects, i).map(async (room) => ({
          roomType: room.roomType,
          carouselImages: (await Promise.all(room.carousel.map((url) => img({ url })))).filter(Boolean),
          moreImages: (await Promise.all(room.more.map((url) => img({ url })))).filter(Boolean),
        })),
      ),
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

  // Single types. Like projects: create in Georgian, then add English to the SAME document.
  // Calling create() once per locale makes two separate documents, and then shared
  // (non-localized) fields such as images never sync between the languages.
  // Only the first create() per type makes a new document; after that it's update() with its documentId.
  const singleTypeIds: Partial<Record<string, string>> = {};
  const save = async (uid: 'api::homepage.homepage' | 'api::about.about' | 'api::site-setting.site-setting', locale: Lang, data: any) => {
    const documentId = singleTypeIds[uid];
    const doc = documentId
      ? await strapi.documents(uid).update({ documentId, locale, status: 'published', data })
      : await strapi.documents(uid).create({ locale, status: 'published', data });
    singleTypeIds[uid] = doc!.documentId;
  };

  for (const locale of ['ka', 'en'] as Lang[]) {
    const d = demo[locale];
    await save('api::homepage.homepage', locale, {
      heroTitle: d.homepage.heroTitle,
      heroSubtitle: d.homepage.heroSubtitle,
      heroImage: await img(d.homepage.heroImage),
      statement: d.homepage.statement,
      services: d.homepage.services,
    });
    await save('api::about.about', locale, {
      title: d.about.title,
      lead: d.about.lead,
      story: d.about.story,
      image: await img(d.about.image),
      approach: d.about.approach,
    });
    const s = d.settings;
    await save('api::site-setting.site-setting', locale, {
      siteName: s.siteName, phone: s.phone, email: s.email, address: s.address, hours: s.hours,
      mapUrl: s.mapUrl, latitude: s.latitude, longitude: s.longitude, social: s.social,
      seoTitle: s.seoTitle, seoDescription: s.seoDescription, ogImage: await img(s.ogImage),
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
        await seedPeople(strapi);
      } catch (error) {
        strapi.log.error('[seed] Failed to import demo content');
        strapi.log.error(error);
      }
    }
  },
};
