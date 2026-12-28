import type { SubjectName } from '../types/lms';

export const ASSETS = {
  heroStudents: '/src/assets/images/hero_indian_students_1798457096371.jpg',
  aboutTeacher: '/src/assets/images/about_indian_teacher_1798457095758.jpg',
  mathematics: '/src/assets/images/course_mathematics_1798457098880.jpg',
  science: '/src/assets/images/course_science_1798457098357.jpg',
  languages: '/src/assets/images/course_english_hindi_1798457099448.jpg',
  socialScience: '/src/assets/images/course_social_science_1798457099257.jpg',
} as const;

export const SUBJECT_THUMBNAILS: Record<string, string> = {
  Mathematics: ASSETS.mathematics,
  Science: ASSETS.science,
  English: ASSETS.languages,
  Hindi: ASSETS.languages,
  'Social Science': ASSETS.socialScience,
};

export function getSubjectThumbnail(subject: string): string {
  return SUBJECT_THUMBNAILS[subject] ?? ASSETS.languages;
}

export const CONTACT_INFO = {
  brandName: 'A.K. Home Tuition Classes',
  shortName: 'A.K. Home Tuition',
  tagline: 'Learn Today, Lead Tomorrow',
  phonePrimary: '+91 9341707990',
  phoneAlternate: '+91 9102987235',
  whatsappNumber: '919341707990',
  email: 'ak7082696@gmail.com',
  location: 'Phulwari Sharif, Patna, Bihar',
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
