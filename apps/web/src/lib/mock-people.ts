/**
 * Demo founders: the studio is two people, both founders and architect-designers.
 * Every name, text and achievement here is INVENTED (organisations are called "Demo …" on purpose).
 * Replace them with real, checkable facts in Strapi before the site goes live.
 */
import type { Locale } from '@/i18n/config'
import type { AchievementType, Block, Person } from './types'

const p = (text: string): Block => ({ type: 'paragraph', children: [{ type: 'text', text }] })

type L<T> = Record<Locale, T>

type Seed = {
  slug: string
  joinedYear: number
  name: L<string>
  role: L<string>
  focus: L<string>
  education: L<string>
  languages: L<string>
  quote: L<string>
  bio: L<string[]>
  achievements: { type: AchievementType; year: number; title: L<string>; organisation: L<string> }[]
}

const seeds: Seed[] = [
  {
    slug: 'mariam-k', joinedYear: 2016,
    name: { en: 'Mariam K.', ka: 'მარიამ კ.' },
    role: { en: 'Founder, architect-designer', ka: 'დამფუძნებელი, არქიტექტორ-დიზაინერი' },
    focus: { en: 'Private houses', ka: 'კერძო სახლები' },
    education: { en: 'Master of Architecture', ka: 'არქიტექტურის მაგისტრი' },
    languages: { en: 'Georgian, English', ka: 'ქართული, ინგლისური' },
    quote: { en: 'A good house is quiet. You notice the light before you notice the walls.', ka: 'კარგი სახლი მშვიდია. ჯერ სინათლეს ამჩნევ, კედლებს კი მერე.' },
    bio: {
      en: ['We founded the studio together. I draw the houses and stay with every project from the first conversation to the last day on site.', 'At the first meeting I ask how your day goes: where you drink coffee, who wakes up first, what you never have space for. The plan of the house starts from those answers.'],
      ka: ['სტუდია ერთად დავაარსეთ. მე სახლებს ვხაზავ და ყველა პროექტს პირველი საუბრიდან ობიექტზე ბოლო დღემდე მივყვები.', 'პირველ შეხვედრაზე გეკითხებით, როგორ გადის თქვენი დღე: სად სვამთ ყავას, ვინ იღვიძებს პირველი, რისთვის არასოდეს გყოფნით ადგილი. სახლის გეგმა სწორედ ამ პასუხებით იწყება.'],
    },
    achievements: [
      { type: 'award', year: 2025, title: { en: 'House of the Year, winner', ka: 'წლის სახლი, გამარჯვებული' }, organisation: { en: 'Demo Architecture Awards', ka: 'სადემონსტრაციო არქიტექტურული ჯილდო' } },
      { type: 'talk', year: 2023, title: { en: 'Building on a slope', ka: 'მშენებლობა ფერდობზე' }, organisation: { en: 'Demo Design Conference', ka: 'სადემონსტრაციო დიზაინის კონფერენცია' } },
      { type: 'publication', year: 2021, title: { en: 'Ten small studios to watch', ka: 'ათი პატარა სტუდია, რომელსაც უნდა დააკვირდეთ' }, organisation: { en: 'Demo Magazine', ka: 'სადემონსტრაციო ჟურნალი' } },
    ],
  },
  {
    slug: 'ana-g', joinedYear: 2016,
    name: { en: 'Ana G.', ka: 'ანა გ.' },
    role: { en: 'Founder, architect-designer', ka: 'დამფუძნებელი, არქიტექტორ-დიზაინერი' },
    focus: { en: 'Interiors, materials, light', ka: 'ინტერიერი, მასალები, განათება' },
    education: { en: 'Master of Architecture', ka: 'არქიტექტურის მაგისტრი' },
    languages: { en: 'Georgian, English, Italian', ka: 'ქართული, ინგლისური, იტალიური' },
    quote: { en: 'Touch the material first. The colour can wait.', ka: 'ჯერ მასალას შეეხეთ. ფერი მოიცდის.' },
    bio: {
      en: ['We founded the studio together. I choose the materials, furniture and light that turn a finished building into a home.', 'You will see and touch real samples before we decide anything. I also plan the lighting for morning, evening and night, because one room is really three.'],
      ka: ['სტუდია ერთად დავაარსეთ. მე ვარჩევ მასალებს, ავეჯსა და განათებას, რომლებიც დასრულებულ შენობას სახლად აქცევს.', 'სანამ რამეს გადავწყვეტთ, ნამდვილ ნიმუშებს ნახავთ და ხელით შეეხებით. განათებას ცალ-ცალკე ვგეგმავ დილისთვის, საღამოსა და ღამისთვის, რადგან ერთი ოთახი სინამდვილეში სამია.'],
    },
    achievements: [
      { type: 'award', year: 2024, title: { en: 'Best apartment interior, shortlist', ka: 'ბინის საუკეთესო ინტერიერი, ფინალისტი' }, organisation: { en: 'Demo Interior Awards', ka: 'სადემონსტრაციო ინტერიერის ჯილდო' } },
      { type: 'certificate', year: 2022, title: { en: 'Lighting design for homes', ka: 'საცხოვრებელი სივრცის განათების დიზაინი' }, organisation: { en: 'Demo Design School', ka: 'სადემონსტრაციო დიზაინის სკოლა' } },
    ],
  },
]

export function mockPeople(locale: Locale): Person[] {
  return seeds.map((s, i) => ({
    slug: s.slug,
    name: s.name[locale],
    role: s.role[locale],
    photo: null,
    joinedYear: s.joinedYear,
    focus: s.focus[locale],
    education: s.education[locale],
    languages: s.languages[locale],
    quote: s.quote[locale],
    bio: s.bio[locale].map(p),
    achievements: s.achievements.map((a) => ({ type: a.type, year: a.year, title: a.title[locale], organisation: a.organisation[locale], url: null })),
    sortOrder: (i + 1) * 10,
  }))
}
