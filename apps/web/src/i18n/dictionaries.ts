import type { Locale } from './config'

const en = {
  nav: { projects: 'Projects', about: 'Studio', contact: 'Contact', menu: 'Menu', close: 'Close' },
  common: {
    viewProject: 'View project',
    allProjects: 'All projects',
    seeAll: 'See all projects',
    next: 'Next project',
    previous: 'Previous project',
    backToTop: 'Back to top',
    localTime: 'Tbilisi',
    scroll: 'Scroll',
    loading: 'Loading',
    view: 'View',
    drag: 'Drag',
  },
  home: {
    selected: 'Selected works',
    index: 'Index',
    services: 'What we do',
    ctaKicker: 'Planning a home?',
    ctaTitle: "Let's draw it together",
    ctaButton: 'Start a project',
  },
  projects: {
    title: 'Projects',
    intro: 'Houses, apartments and interiors designed between the mountains and the sea.',
    count: 'works',
  },
  types: { all: 'All', house: 'House', apartment: 'Apartment', interior: 'Interior', commercial: 'Commercial' },
  serviceNames: { architecture: 'Architecture', interior: 'Interior design', renovation: 'Renovation', landscape: 'Landscape' },
  specs: { location: 'Location', year: 'Year', area: 'Area', type: 'Type', services: 'Services' },
  project: { gallery: 'Gallery', plans: 'Drawings', story: 'The story' },
  about: { title: 'The studio', approach: 'Approach', team: 'People', process: 'Process' },
  contact: {
    title: 'Contact',
    kicker: 'Write to us',
    phone: 'Phone',
    email: 'Email',
    address: 'Studio',
    hours: 'Hours',
    social: 'Follow',
    form: {
      name: 'Your name',
      contact: 'Phone or email',
      message: 'Tell us about your project',
      submit: 'Send message',
      sending: 'Sending…',
      success: 'Thank you. We will reply within two working days.',
      error: 'Something went wrong. Please call or email us instead.',
    },
  },
  notFound: { title: 'Lost in the plans', text: 'This page does not exist.', back: 'Back to projects' },
  footer: { rights: 'All rights reserved' },
}

export type Dictionary = typeof en

const ka: Dictionary = {
  nav: { projects: 'პროექტები', about: 'სტუდია', contact: 'კონტაქტი', menu: 'მენიუ', close: 'დახურვა' },
  common: {
    viewProject: 'პროექტის ნახვა',
    allProjects: 'ყველა პროექტი',
    seeAll: 'ყველა პროექტის ნახვა',
    next: 'შემდეგი პროექტი',
    previous: 'წინა პროექტი',
    backToTop: 'ზემოთ',
    localTime: 'თბილისი',
    scroll: 'ქვემოთ',
    loading: 'იტვირთება',
    view: 'ნახვა',
    drag: 'გადაწიე',
  },
  home: {
    selected: 'რჩეული ნამუშევრები',
    index: 'ინდექსი',
    services: 'რას ვაკეთებთ',
    ctaKicker: 'სახლს გეგმავთ?',
    ctaTitle: 'მოდი, ერთად დავხატოთ',
    ctaButton: 'პროექტის დაწყება',
  },
  projects: {
    title: 'პროექტები',
    intro: 'სახლები, ბინები და ინტერიერები — მთებსა და ზღვას შორის.',
    count: 'ნამუშევარი',
  },
  types: { all: 'ყველა', house: 'სახლი', apartment: 'ბინა', interior: 'ინტერიერი', commercial: 'კომერციული' },
  serviceNames: { architecture: 'არქიტექტურა', interior: 'ინტერიერის დიზაინი', renovation: 'რენოვაცია', landscape: 'ლანდშაფტი' },
  specs: { location: 'ადგილი', year: 'წელი', area: 'ფართი', type: 'ტიპი', services: 'სერვისები' },
  project: { gallery: 'გალერეა', plans: 'ნახაზები', story: 'ისტორია' },
  about: { title: 'სტუდია', approach: 'მიდგომა', team: 'გუნდი', process: 'პროცესი' },
  contact: {
    title: 'კონტაქტი',
    kicker: 'მოგვწერეთ',
    phone: 'ტელეფონი',
    email: 'ელფოსტა',
    address: 'სტუდია',
    hours: 'სამუშაო საათები',
    social: 'გამოგვყევით',
    form: {
      name: 'თქვენი სახელი',
      contact: 'ტელეფონი ან ელფოსტა',
      message: 'მოგვიყევით თქვენი პროექტის შესახებ',
      submit: 'გაგზავნა',
      sending: 'იგზავნება…',
      success: 'გმადლობთ. ორი სამუშაო დღის განმავლობაში გიპასუხებთ.',
      error: 'რაღაც შეცდომა მოხდა. გთხოვთ, დაგვირეკოთ ან მოგვწეროთ ელფოსტით.',
    },
  },
  notFound: { title: 'გეგმებში დავიკარგეთ', text: 'ეს გვერდი არ არსებობს.', back: 'პროექტებზე დაბრუნება' },
  footer: { rights: 'ყველა უფლება დაცულია' },
}

const dictionaries: Record<Locale, Dictionary> = { en, ka }

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}
