import type { Locale } from './config'

/**
 * Privacy text, written for Georgia's Law on Personal Data Protection (Article 24: what people must be told
 * before they send their data). It describes what the site really does, so update it when that changes:
 * a new service, analytics, a newsletter, or another storage period.
 */
type Section = { title: string; text: string[] }
type Privacy = { title: string; intro: string; updated: string; who: string; sections: Section[] }

const en: Privacy = {
  title: 'Privacy',
  intro: 'What happens to your details when you write to us, in plain words.',
  updated: 'Last updated: 23 December 2026',
  who: 'Who is responsible',
  sections: [
    { title: 'What we collect', text: ['Only what you write in the contact form: your name, your phone or email, your message, and, if you choose them, the project type and approximate area. Please do not send sensitive details, such as information about health.', 'You do not have to give us anything. But without a name, a contact and a message we cannot answer you through the form.'] },
    { title: 'Why we use it', text: ['To read your request, to answer you, and to prepare a possible contract if you ask for one. The law allows this because you contacted us yourself (Article 5(1)(b) and (j) of the Law of Georgia on Personal Data Protection).', 'We do not send advertising and we do not sell your details.'] },
    { title: 'Who can see it', text: ['The two founders of the studio, and the technical services that run this website and deliver our email. Some of these services may keep data on servers outside Georgia.'] },
    { title: 'How long we keep it', text: ['Up to 12 months after our last conversation. If we start a project together, we keep what the contract and the law require.'] },
    { title: 'Your rights', text: ['You can ask us what we hold about you, get a copy, correct it, or ask us to stop using it, block it or delete it. Write to the email above. We answer within 10 working days.', 'If you are not happy with our answer, you can complain to the State Audit Office of Georgia, which supervises data protection, or go to court.'] },
    { title: 'Cookies', text: ['This website has no advertising or analytics cookies. Your browser only remembers two small things: that you have already seen the opening animation and the drawn room on the Studio page. They stay on your device and say nothing about who you are.'] },
  ],
}

const ka: Privacy = {
  title: 'კონფიდენციალურობა',
  intro: 'მარტივად იმის შესახებ, რა ემართება თქვენს მონაცემებს, როცა გვწერთ.',
  updated: 'ბოლო განახლება: 2026 წლის 23 დეკემბერი',
  who: 'ვინ არის პასუხისმგებელი',
  sections: [
    { title: 'რას ვაგროვებთ', text: ['მხოლოდ იმას, რასაც საკონტაქტო ფორმაში წერთ: სახელს, ტელეფონს ან ელფოსტას, შეტყობინებას და, თუ აირჩევთ, პროექტის ტიპსა და სავარაუდო ფართს. გთხოვთ, ნუ გამოგვიგზავნით განსაკუთრებულ მონაცემებს, მაგალითად, ინფორმაციას ჯანმრთელობის შესახებ.', 'მონაცემების მოწოდება სავალდებულო არ არის. თუმცა სახელის, საკონტაქტო ინფორმაციისა და შეტყობინების გარეშე ფორმის საშუალებით ვერ გიპასუხებთ.'] },
    { title: 'რისთვის ვიყენებთ', text: ['თქვენი მოთხოვნის განსახილველად, პასუხის გასაცემად და, თუ მოგვმართავთ, ხელშეკრულების მოსამზადებლად. კანონი ამის უფლებას გვაძლევს, რადგან თქვენ თვითონ მოგვმართეთ („პერსონალურ მონაცემთა დაცვის შესახებ“ საქართველოს კანონი, მე-5 მუხლის პირველი პუნქტის „ბ“ და „კ“ ქვეპუნქტები).', 'რეკლამას არ გიგზავნით და თქვენს მონაცემებს არ ვყიდით.'] },
    { title: 'ვინ ხედავს', text: ['სტუდიის ორი დამფუძნებელი და ტექნიკური სერვისები, რომლებიც ამ საიტის მუშაობასა და ელფოსტის მიწოდებას უზრუნველყოფს. ზოგიერთმა სერვისმა მონაცემები შეიძლება საქართველოს ფარგლებს გარეთ არსებულ სერვერებზე შეინახოს.'] },
    { title: 'რამდენ ხანს ვინახავთ', text: ['ჩვენი ბოლო საუბრიდან არაუმეტეს 12 თვისა. თუ ერთად პროექტს დავიწყებთ, შევინახავთ იმას, რასაც ხელშეკრულება და კანონი მოითხოვს.'] },
    { title: 'თქვენი უფლებები', text: ['შეგიძლიათ გვკითხოთ, რა მონაცემებს ვინახავთ თქვენ შესახებ, მიიღოთ ასლი, მოითხოვოთ მათი გასწორება, გამოყენების შეწყვეტა, დაბლოკვა ან წაშლა. მოგვწერეთ ზემოთ მითითებულ ელფოსტაზე. გიპასუხებთ 10 სამუშაო დღის განმავლობაში.', 'თუ ჩვენი პასუხი არ დაგაკმაყოფილებთ, შეგიძლიათ მიმართოთ სახელმწიფო აუდიტის სამსახურს, რომელიც მონაცემთა დაცვას ზედამხედველობს, ან სასამართლოს.'] },
    { title: 'ქუქი-ფაილები', text: ['საიტს სარეკლამო ან ანალიტიკური ქუქი-ფაილები არ აქვს. თქვენი ბრაუზერი მხოლოდ ორ რამეს იმახსოვრებს: რომ საწყისი ანიმაცია და სტუდიის გვერდზე დახატული ოთახი უკვე ნახეთ. ეს თქვენს მოწყობილობაზე რჩება და თქვენს ვინაობაზე არაფერს ამბობს.'] },
  ],
}

export const privacy: Record<Locale, Privacy> = { en, ka }
