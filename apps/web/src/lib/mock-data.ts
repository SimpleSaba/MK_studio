/**
 * Demo content used when STRAPI_URL is not set, so the site runs before the CMS exists.
 * All names, texts and images are placeholders — replace them in Strapi.
 */
import type { Locale } from '@/i18n/config'
import type { About, Block, Homepage, Media, Project, ProjectType, Room, RoomType, ServiceKey, SiteSettings } from './types'

const img = (name: string, alt: string): Media => ({ url: `/images/projects/${name}.jpg`, width: 1600, height: 1040, alt })
const p = (text: string): Block => ({ type: 'paragraph', children: [{ type: 'text', text }] })

type L<T> = Record<Locale, T>

type Seed = {
  slug: string
  type: ProjectType
  year: number
  area: number
  services: ServiceKey[]
  featured: boolean
  title: L<string>
  location: L<string>
  short: L<string>
  story: L<string[]>
}

const seeds: Seed[] = [
  {
    slug: 'villa-mtatsminda', type: 'house', year: 2025, area: 420, services: ['architecture', 'interior', 'landscape'], featured: true,
    title: { en: 'Villa Mtatsminda', ka: 'ვილა მთაწმინდა' },
    location: { en: 'Tbilisi', ka: 'თბილისი' },
    short: { en: 'A cantilevered family house on the slope above the old city, opened to the evening light.', ka: 'კონსოლური საოჯახო სახლი ძველი ქალაქის თავზე, ფერდობზე, საღამოს შუქისკენ გახსნილი.' },
    story: {
      en: [
        'The clients asked for a house that would feel calm despite the steep site. We answered with two long concrete slabs that float over the slope and frame the view of the old city.',
        'Inside, walnut, travertine and brass create a warm counterpoint to the raw structure. Every main room faces west, so the house glows at sunset.',
        'The terrace pool sits on the edge of the lower slab, its surface lining up with the horizon.',
      ],
      ka: [
        'დამკვეთებს სურდათ სახლი, რომელიც ციცაბო ნაკვეთის მიუხედავად მშვიდად იგრძნობოდა. ჩვენ ვუპასუხეთ ორი გრძელი ბეტონის ფილით, რომლებიც ფერდობს ზემოთ ეკიდება და ძველი ქალაქის ხედს ჩარჩოში სვამს.',
        'შიგნით კაკალი, ტრავერტინი და სპილენძი თბილ კონტრასტს ქმნის უხეშ კონსტრუქციასთან. ყველა მთავარი ოთახი დასავლეთისკენაა მიმართული, ამიტომ მზის ჩასვლისას სახლი ანათებს.',
        'ტერასის აუზი ქვედა ფილის კიდეზეა და მისი ზედაპირი ჰორიზონტს ემთხვევა.',
      ],
    },
  },
  {
    slug: 'tskneti-forest-house', type: 'house', year: 2024, area: 310, services: ['architecture', 'interior'], featured: true,
    title: { en: 'Tskneti Forest House', ka: 'წყნეთის ტყის სახლი' },
    location: { en: 'Tskneti', ka: 'წყნეთი' },
    short: { en: 'A timber gable house hidden among pines, built around one tall living room.', ka: 'ხის ორფერდა სახლი ფიჭვებს შორის, ერთი მაღალი მისაღები ოთახის გარშემო.' },
    story: {
      en: [
        'The plot was full of old pines, and we kept every one of them. The house slips between the trunks with a simple gable form clad in charred larch.',
        'A double-height living room with a fully glazed gable turns the forest into the main decoration of the house.',
      ],
      ka: [
        'ნაკვეთი ძველი ფიჭვებით იყო სავსე და ყველა მათგანი შევინარჩუნეთ. სახლი ტოტებს შორის ჩაეტია მარტივი ორფერდა ფორმით, დამწვარი ლარიქსით მოპირკეთებული.',
        'ორსართულიანი სიმაღლის მისაღები, სრულად მინით დაფარული ფრონტონით, ტყეს სახლის მთავარ დეკორაციად აქცევს.',
      ],
    },
  },
  {
    slug: 'vake-penthouse', type: 'apartment', year: 2024, area: 240, services: ['interior', 'renovation'], featured: true,
    title: { en: 'Vake Penthouse', ka: 'ვაკის პენტჰაუსი' },
    location: { en: 'Tbilisi', ka: 'თბილისი' },
    short: { en: 'Arches, brass and warm limestone for a penthouse with a view of Mtatsminda.', ka: 'თაღები, სპილენძი და თბილი კირქვა პენტჰაუსისთვის მთაწმინდის ხედით.' },
    story: {
      en: [
        'A 1970s top floor turned into a bright home. We replaced dark corridors with a sequence of arched openings that lead the eye to the terrace.',
        'The palette is limestone, oiled oak and brushed brass, with custom furniture made by local craftsmen.',
      ],
      ka: [
        '1970-იანი წლების ბოლო სართული ნათელ სახლად ვაქციეთ. ბნელი დერეფნები თაღოვანი გასასვლელების რიგით შევცვალეთ, რომელიც მზერას ტერასისკენ მიმართავს.',
        'პალიტრა — კირქვა, ზეთით დამუშავებული მუხა და სპილენძი, ადგილობრივი ოსტატების მიერ დამზადებული ავეჯით.',
      ],
    },
  },
  {
    slug: 'sololaki-residence', type: 'interior', year: 2023, area: 180, services: ['interior', 'renovation'], featured: false,
    title: { en: 'Sololaki Residence', ka: 'სოლოლაკის რეზიდენცია' },
    location: { en: 'Tbilisi, Old Town', ka: 'თბილისი, ძველი ქალაქი' },
    short: { en: 'Restoring a 19th-century apartment with painted ceilings and deep red walls.', ka: 'XIX საუკუნის ბინის რესტავრაცია მოხატული ჭერებითა და მუქი წითელი კედლებით.' },
    story: {
      en: [
        'We restored the original painted ceilings and parquet, then added a quiet modern layer: hidden storage, new lighting and a kitchen in oxblood lacquer.',
      ],
      ka: [
        'აღვადგინეთ ორიგინალური მოხატული ჭერები და პარკეტი, შემდეგ კი დავამატეთ მშვიდი თანამედროვე ფენა: დამალული სათავსოები, ახალი განათება და მუქი წითელი ლაქის სამზარეულო.',
      ],
    },
  },
  {
    slug: 'kazbegi-stone-retreat', type: 'house', year: 2023, area: 260, services: ['architecture', 'landscape'], featured: true,
    title: { en: 'Kazbegi Stone Retreat', ka: 'ყაზბეგის ქვის სახლი' },
    location: { en: 'Stepantsminda', ka: 'სტეფანწმინდა' },
    short: { en: 'A low stone house that frames Mount Kazbek through one long window.', ka: 'დაბალი ქვის სახლი, რომელიც ყაზბეგის მთას ერთი გრძელი ფანჯრით აჩარჩოებს.' },
    story: {
      en: [
        'Built from local stone, the house lies low against the wind. One long window, eleven metres wide, frames the mountain like a painting.',
      ],
      ka: [
        'ადგილობრივი ქვით ნაგები სახლი ქარისგან დაბლაა გაწოლილი. ერთი გრძელი, თერთმეტმეტრიანი ფანჯარა მთას ნახატივით აჩარჩოებს.',
      ],
    },
  },
  {
    slug: 'batumi-seafront', type: 'apartment', year: 2022, area: 150, services: ['interior'], featured: true,
    title: { en: 'Batumi Seafront', ka: 'ბათუმის სანაპირო' },
    location: { en: 'Batumi', ka: 'ბათუმი' },
    short: { en: 'A holiday apartment in teal and sand tones, twenty floors above the Black Sea.', ka: 'დასასვენებელი ბინა ზღვისფერ და ქვიშისფერ ტონებში, შავი ზღვიდან ოცი სართულის სიმაღლეზე.' },
    story: {
      en: ['Materials that survive salt and sun: terrazzo floors, lacquered teal joinery and linen everywhere.'],
      ka: ['მასალები, რომლებიც მარილსა და მზეს უძლებს: ტერაცოს იატაკი, ზღვისფერი ლაქიანი ავეჯი და სელის ქსოვილი ყველგან.'],
    },
  },
  {
    slug: 'rustaveli-cafe', type: 'commercial', year: 2023, area: 210, services: ['interior'], featured: false,
    title: { en: 'Café Rustaveli', ka: 'კაფე რუსთაველი' },
    location: { en: 'Tbilisi', ka: 'თბილისი' },
    short: { en: 'A grand café behind a historic arcade, in velvet, mirror and oxblood.', ka: 'დიდი კაფე ისტორიული არკადის მიღმა — ხავერდი, სარკე და მუქი წითელი.' },
    story: {
      en: ['We repeated the rhythm of the historic arcade inside, with deep red arches that hold the booths and the bar.'],
      ka: ['ისტორიული არკადის რიტმი შიგნითაც გავიმეორეთ — მუქი წითელი თაღებით, რომლებშიც კუპეები და ბარია განთავსებული.'],
    },
  },
  {
    slug: 'kakheti-wine-house', type: 'commercial', year: 2022, area: 520, services: ['architecture', 'interior', 'landscape'], featured: false,
    title: { en: 'Kakheti Wine House', ka: 'კახეთის ღვინის სახლი' },
    location: { en: 'Sighnaghi', ka: 'სიღნაღი' },
    short: { en: 'A tasting house with a brick vault over the qvevri cellar.', ka: 'დეგუსტაციის სახლი აგურის თაღით ქვევრის მარანზე.' },
    story: {
      en: ['A long brick colonnade faces the Alazani valley. Below it, the qvevri cellar keeps an even temperature all year.'],
      ka: ['გრძელი აგურის კოლონადა ალაზნის ველს გადაჰყურებს. მის ქვეშ ქვევრის მარანი მთელი წლის განმავლობაში თანაბარ ტემპერატურას ინარჩუნებს.'],
    },
  },
]

/**
 * Demo rooms. There are only 4 images per demo project, so rooms borrow from the other projects.
 * Same logic as demoRooms() in apps/cms/src/index.ts.
 */
const ROOM_SETS: Record<ProjectType, RoomType[]> = {
  house: ['living_room', 'kitchen', 'bedroom'],
  apartment: ['living_room', 'bedroom', 'bathroom'],
  interior: ['living_room', 'dining_room', 'bathroom'],
  commercial: ['dining_room', 'terrace'],
}
function demoRooms(index: number, alt: string): Room[] {
  const pool = seeds.flatMap((s) => ['cover', '1', '2', '3'].map((n) => `${s.slug}-${n}`))
  let cursor = index * 4
  const take = (n: number) => Array.from({ length: n }, (_, k) => img(pool[cursor++ % pool.length], `${alt} — ${k + 1}`))
  return ROOM_SETS[seeds[index].type].map((type, r) => ({ type, title: null, carousel: take(5), more: take(4 + r * 3) }))
}

export function mockProjects(locale: Locale): Project[] {
  return seeds.map((s, i) => ({
    slug: s.slug,
    title: s.title[locale],
    projectType: s.type,
    location: s.location[locale],
    year: s.year,
    area: s.area,
    services: s.services,
    shortDescription: s.short[locale],
    description: s.story[locale].map(p),
    cover: img(`${s.slug}-cover`, s.title[locale]),
    gallery: [1, 2, 3].map((n) => img(`${s.slug}-${n}`, `${s.title[locale]} — ${n}`)),
    plans: [],
    rooms: demoRooms(i, s.title[locale]),
    featured: s.featured,
    sortOrder: i + 1,
  }))
}

export function mockHomepage(locale: Locale): Homepage {
  const en = locale === 'en'
  return {
    heroTitle: 'MK Studio',
    heroSubtitle: en ? 'Architecture & interiors, Tbilisi' : 'არქიტექტურა და ინტერიერი, თბილისი',
    heroImage: img('hero', en ? 'A house at sunset' : 'სახლი მზის ჩასვლისას'),
    statement: en
      ? 'We design homes the way old films were made — slowly, by hand, with light as the main character.'
      : 'სახლებს ისე ვაპროექტებთ, როგორც ძველ ფილმებს იღებდნენ — ნელა, ხელით და სინათლით, როგორც მთავარი გმირით.',
    services: en
      ? [
          { title: 'Architecture', text: 'Private houses and small buildings, from the first sketch to the last detail on site.' },
          { title: 'Interior design', text: 'Complete interiors with custom furniture, lighting and material palettes.' },
          { title: 'Renovation', text: 'New life for old apartments, with respect for what was there first.' },
          { title: 'Landscape', text: 'Gardens and terraces that make the house part of its land.' },
        ]
      : [
          { title: 'არქიტექტურა', text: 'კერძო სახლები და მცირე შენობები — პირველი ესკიზიდან ობიექტზე ბოლო დეტალამდე.' },
          { title: 'ინტერიერის დიზაინი', text: 'სრული ინტერიერები ინდივიდუალური ავეჯით, განათებითა და მასალების პალიტრით.' },
          { title: 'რენოვაცია', text: 'ახალი სიცოცხლე ძველი ბინებისთვის, იმის პატივისცემით, რაც იქ ადრე იყო.' },
          { title: 'ლანდშაფტი', text: 'ბაღები და ტერასები, რომლებიც სახლს მისი მიწის ნაწილად აქცევს.' },
        ],
  }
}

export function mockAbout(locale: Locale): About {
  const en = locale === 'en'
  return {
    title: en ? 'A small studio with a long attention span' : 'პატარა სტუდია დიდი ყურადღებით',
    lead: en
      ? 'MK Studio was founded in Tbilisi in 2016. We take on a few projects a year so that every one of them gets our full attention.'
      : 'MK Studio თბილისში 2016 წელს დაარსდა. წელიწადში მხოლოდ რამდენიმე პროექტს ვიღებთ, რათა თითოეულს სრული ყურადღება დავუთმოთ.',
    story: en
      ? [p('We love warm materials, honest structure and rooms that change with the light of the day. Our work moves between new houses, careful renovations and complete interiors.'), p('Every project starts with long conversations and hand sketches, and ends on site with the people who build it.')]
      : [p('გვიყვარს თბილი მასალები, გულწრფელი კონსტრუქცია და ოთახები, რომლებიც დღის სინათლესთან ერთად იცვლება. ჩვენი საქმე მოიცავს ახალ სახლებს, ფრთხილ რენოვაციებსა და სრულ ინტერიერებს.'), p('ყოველი პროექტი იწყება ხანგრძლივი საუბრებითა და ხელით ნახატი ესკიზებით, და მთავრდება ობიექტზე, იმ ადამიანებთან ერთად, ვინც მას აშენებს.')],
    image: img('about', en ? 'Studio' : 'სტუდია'),
    approach: en
      ? [
          { title: 'Listen', text: 'We start with how you live, not with how the house should look.' },
          { title: 'Sketch', text: 'Ideas are drawn by hand first, then tested in models and 3D.' },
          { title: 'Detail', text: 'Every joint, handle and lamp is drawn before it is built.' },
          { title: 'Build', text: 'We stay on site until the last light is switched on.' },
        ]
      : [
          { title: 'მოსმენა', text: 'ვიწყებთ იმით, თუ როგორ ცხოვრობთ, და არა იმით, როგორ უნდა გამოიყურებოდეს სახლი.' },
          { title: 'ესკიზი', text: 'იდეებს ჯერ ხელით ვხატავთ, შემდეგ კი მაკეტებსა და 3D-ში ვამოწმებთ.' },
          { title: 'დეტალი', text: 'ყოველი შეერთება, სახელური და ნათურა იხაზება, სანამ აშენდება.' },
          { title: 'მშენებლობა', text: 'ობიექტზე ვრჩებით, სანამ ბოლო ნათურა არ აინთება.' },
        ],
    team: en
      ? [
          { name: 'Mariam K.', role: 'Founder, architect' },
          { name: 'Nino B.', role: 'Interior designer' },
          { name: 'Giorgi T.', role: 'Architect' },
          { name: 'Ana L.', role: 'Project manager' },
        ]
      : [
          { name: 'მარიამ კ.', role: 'დამფუძნებელი, არქიტექტორი' },
          { name: 'ნინო ბ.', role: 'ინტერიერის დიზაინერი' },
          { name: 'გიორგი თ.', role: 'არქიტექტორი' },
          { name: 'ანა ლ.', role: 'პროექტის მენეჯერი' },
        ],
  }
}

export function mockSettings(locale: Locale): SiteSettings {
  const en = locale === 'en'
  return {
    siteName: 'MK Studio',
    phone: '+995 555 00 00 00',
    email: 'hello@mkstudio.ge',
    address: en ? '12 Example Street, Tbilisi' : 'მაგალითის ქ. 12, თბილისი',
    hours: en ? 'Mon–Fri, 10:00–19:00' : 'ორშ–პარ, 10:00–19:00',
    mapUrl: 'https://maps.google.com/?q=Tbilisi',
    latitude: 41.6938,
    longitude: 44.8015,
    social: [
      { label: 'Instagram', url: 'https://instagram.com/' },
      { label: 'Facebook', url: 'https://facebook.com/' },
      { label: 'Behance', url: 'https://behance.net/' },
    ],
    seoTitle: en ? 'MK Studio — Architecture & Interiors, Tbilisi' : 'MK Studio — არქიტექტურა და ინტერიერი, თბილისი',
    seoDescription: en
      ? 'Houses, apartments and interiors designed in Tbilisi, Georgia.'
      : 'სახლები, ბინები და ინტერიერები — არქიტექტურული სტუდია თბილისში.',
    ogImage: img('hero', 'MK Studio'),
  }
}
