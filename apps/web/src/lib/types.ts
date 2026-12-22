export type Media = {
  url: string
  width: number
  height: number
  alt?: string | null
}

export type ProjectType = 'house' | 'apartment' | 'interior' | 'commercial'
export type ServiceKey = 'architecture' | 'interior' | 'renovation' | 'landscape'
export type RoomType =
  | 'living_room' | 'kitchen' | 'dining_room' | 'bedroom' | 'kids_room' | 'bathroom'
  | 'hallway' | 'office' | 'terrace' | 'exterior' | 'other'

/** A room of a project: up to 5 photos in the carousel, the rest only in the viewer. */
export type Room = {
  type: RoomType
  /** Custom title for the current locale; null means use the room type's name */
  title: string | null
  carousel: Media[]
  more: Media[]
}

/** Strapi "Blocks" rich text (subset we render). */
export type TextNode = { type: 'text'; text: string; bold?: boolean; italic?: boolean }
export type LinkNode = { type: 'link'; url: string; children: TextNode[] }
export type InlineNode = TextNode | LinkNode
export type Block =
  | { type: 'paragraph'; children: InlineNode[] }
  | { type: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; children: InlineNode[] }
  | { type: 'quote'; children: InlineNode[] }
  | { type: 'list'; format: 'ordered' | 'unordered'; children: { type: 'list-item'; children: InlineNode[] }[] }

export type Seo = {
  metaTitle?: string | null
  metaDescription?: string | null
  ogImage?: Media | null
}

export type Project = {
  slug: string
  title: string
  projectType: ProjectType
  location: string
  year: number | null
  area: number | null
  services: ServiceKey[]
  shortDescription: string
  description: Block[]
  cover: Media
  gallery: Media[]
  plans: Media[]
  rooms: Room[]
  featured: boolean
  sortOrder: number
  seo?: Seo | null
}

export type Service = { title: string; text: string }

export type Homepage = {
  heroTitle: string
  heroSubtitle: string
  heroImage: Media
  statement: string
  /** Full-screen photo in the middle of the homepage. Empty: /images/room.jpg is used. */
  roomImage?: Media | null
  services: Service[]
}

export type AchievementType = 'award' | 'publication' | 'certificate' | 'talk'

export type Achievement = {
  type: AchievementType
  year: number
  title: string
  organisation: string
  /** Link to the source, so clients can check it */
  url: string | null
}

export type Person = {
  slug: string
  name: string
  role: string
  photo: Media | null
  joinedYear: number | null
  focus: string
  education: string
  languages: string
  quote: string
  bio: Block[]
  /** Newest first */
  achievements: Achievement[]
  sortOrder: number
}

export type Step = { title: string; text: string }

export type About = {
  title: string
  lead: string
  story: Block[]
  image: Media
  approach: Step[]
}

export type SocialLink = { label: string; url: string }

export type SiteSettings = {
  siteName: string
  phone: string
  email: string
  hours: string
  social: SocialLink[]
  seoTitle: string
  seoDescription: string
  ogImage?: Media | null
}
