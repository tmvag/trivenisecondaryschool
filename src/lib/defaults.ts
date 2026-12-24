import {
  AcademicProgram,
  HomepageSection,
  NavigationItem,
  RoleDefinition,
  SchoolSettings,
  Slide,
} from './types';

export const ASSET_CAMPUS = '/src/assets/images/hero_campus_1798121695501.jpg';
export const ASSET_CLASSROOM = '/src/assets/images/hero_classroom_1798121696039.jpg';
export const ASSET_LIBRARY = '/src/assets/images/library_interior_1798121698423.jpg';
export const ASSET_PRINCIPAL = '/src/assets/images/principal_portrait_1798121698387.jpg';
export const ASSET_EMBLEM = '/src/assets/images/school_emblem_1798121698195.jpg';

// Verified initial school identity ONLY — no fabricated contact info, achievements, or stats.
export const INITIAL_SCHOOL_SETTINGS: SchoolSettings = {
  id: 'main',
  nameEn: 'Triveni Secondary School',
  nameNe: 'त्रिवेणी माध्यमिक विद्यालय',
  schoolCode: '03450154',
  schoolType: 'Community Secondary School',
  affiliation: 'National Examinations Board (NEB), Nepal',
  levels: 'Nursery to Grade 12',
  principalName: 'Gyanendra Bahadur Karki',
  principalNameNe: 'ज्ञानेन्द्र बहादुर कार्की',
  principalPhotoUrl: ASSET_PRINCIPAL,
  principalMessageEn:
    'Welcome to Triveni Secondary School, Tallo Katari. As a community secondary school serving learners from Nursery to Grade 12, our commitment is to foster disciplined scholarship, inclusive education, and responsible citizenship in partnership with parents and the local community. This digital portal connects our students, guardians, faculty, and administration transparently.',
  principalMessageNe:
    'त्रिवेणी माध्यमिक विद्यालय, तल्लो कटारीमा यहाँहरूलाई हार्दिक स्वागत छ। नर्सरीदेखि कक्षा १२ सम्मका विद्यार्थीहरूलाई गुणस्तरीय, अनुशासित र समावेशी शिक्षा प्रदान गर्नु हाम्रो मूल लक्ष्य हो। अभिभावक, शिक्षक र समुदायको सहकार्यमा विद्यार्थीहरूको सर्वाङ्गीण विकासका लागि हामी निरन्तर समर्पित छौं।',
  addressEn: 'Tallo Katari, Katari Municipality–4, Udayapur District, Koshi Province, Nepal',
  addressNe: 'तल्लो कटारी, कटारी नगरपालिका–४, उदयपुर जिल्ला, कोशी प्रदेश, नेपाल',
  municipality: 'Katari Municipality',
  ward: '4',
  district: 'Udayapur',
  province: 'Koshi Province',
  country: 'Nepal',
  email: '',
  phone: '',
  establishedDate: '',
  logoUrl: ASSET_EMBLEM,
  mapEmbedUrl:
    'https://www.google.com/maps?q=Katari,+Udayapur,+Nepal&output=embed',
  directionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Katari+Municipality+4+Udayapur+Nepal',
  facebookUrl: '',
  youtubeUrl: '',
  instagramUrl: '',
  primaryColor: '#14532D',
  secondaryColor: '#FFFFFF',
  accentColor: '#CA8A04',
  headerLayout: 'classic',
  footerNoteEn:
    'Official Digital Ecosystem of Triveni Secondary School (School Code: 03450154). Information is maintained directly by the school administration.',
  footerNoteNe:
    'त्रिवेणी माध्यमिक विद्यालय (विद्यालय कोड: ०३४५०१५४) को आधिकारिक डिजिटल प्रणाली।',
  tickerEnabled: true,
  tickerSpeedSeconds: 36,
  seoTitle: 'Triveni Secondary School | Katari-4, Udayapur, Nepal',
  seoDescription:
    'Official website and School Management Information System for Triveni Secondary School, Katari Municipality-4, Udayapur District, Koshi Province, Nepal.',
  graduatesCount: null,
  yearsOfService: null,
};

export const INITIAL_NAVIGATION: NavigationItem[] = [
  { id: 'home', labelEn: 'Home', labelNe: 'गृहपृष्ठ', path: '/', order: 1, visible: true },
  { id: 'about', labelEn: 'About School', labelNe: 'हाम्रो बारेमा', path: '/about', order: 2, visible: true },
  { id: 'academics', labelEn: 'Academics', labelNe: 'शैक्षिक कार्यक्रम', path: '/academics', order: 3, visible: true },
  { id: 'teachers', labelEn: 'Our Teachers', labelNe: 'शिक्षकहरू', path: '/teachers', order: 4, visible: true },
  { id: 'notices', labelEn: 'Notices', labelNe: 'सूचनाहरू', path: '/notices', order: 5, visible: true },
  { id: 'admissions', labelEn: 'Admissions', labelNe: 'भर्ना', path: '/admissions', order: 6, visible: true },
  { id: 'results', labelEn: 'Results', labelNe: 'नतिजा', path: '/results', order: 7, visible: true },
  { id: 'gallery', labelEn: 'Gallery', labelNe: 'ग्यालेरी', path: '/gallery', order: 8, visible: true },
  { id: 'downloads', labelEn: 'Downloads', labelNe: 'डाउनलोड', path: '/downloads', order: 9, visible: true },
  { id: 'events', labelEn: 'Events', labelNe: 'कार्यक्रमहरू', path: '/events', order: 10, visible: true },
  { id: 'contact', labelEn: 'Contact Us', labelNe: 'सम्पर्क', path: '/contact', order: 11, visible: true },
];

export interface FacultyOption {
  id: string;
  name: string;
  nameNe: string;
  allowedClasses: string[];
  description: string;
}

export const FACULTY_OPTIONS: FacultyOption[] = [
  {
    id: 'general',
    name: 'General (School Level)',
    nameNe: 'साधारण (विद्यालय तह)',
    allowedClasses: ['Nursery', 'LKG', 'UKG', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
    description: 'Early childhood, basic, and secondary education through SEE.',
  },
  {
    id: 'plant-science',
    name: 'Plant Science',
    nameNe: 'बाली विज्ञान (Plant Science)',
    allowedClasses: ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'],
    description: 'Applied agricultural and plant science education for Classes 9, 10, 11, and 12.',
  },
  {
    id: 'pure-science',
    name: 'Pure Science',
    nameNe: 'विज्ञान संकाय (Pure Science)',
    allowedClasses: ['Grade 11', 'Grade 12'],
    description: 'NEB-affiliated Grades 11 and 12 Pure Science stream (Physics, Chemistry, Biology, Mathematics).',
  },
  {
    id: 'humanities',
    name: 'Humanities',
    nameNe: '+२ मानविकी',
    allowedClasses: ['Grade 11', 'Grade 12'],
    description: 'NEB-affiliated Grades 11 and 12 Humanities stream.',
  },
  {
    id: 'management',
    name: 'Management',
    nameNe: '+२ व्यवस्थापन',
    allowedClasses: ['Grade 11', 'Grade 12'],
    description: 'NEB-affiliated Grades 11 and 12 Management stream.',
  },
  {
    id: 'education',
    name: 'Education',
    nameNe: '+२ शिक्षाशास्त्र',
    allowedClasses: ['Grade 11', 'Grade 12'],
    description: 'NEB-affiliated Grades 11 and 12 Education stream.',
  },
];

export const INITIAL_PROGRAMS: AcademicProgram[] = [
  {
    id: 'nursery-g10',
    nameEn: 'Nursery to Grade 10',
    nameNe: 'नर्सरी देखि कक्षा १० सम्म',
    level: 'Early Childhood, Basic & Secondary Education',
    affiliation: 'Government of Nepal Curriculum / SEE',
    descriptionEn:
      'Foundational literacy, numeracy, science, languages, social studies, and co-curricular learning from Nursery through Grade 10 leading to the Secondary Education Examination (SEE).',
    descriptionNe:
      'नर्सरीदेखि कक्षा १० सम्म आधारभूत तथा माध्यमिक तहको राष्ट्रिय पाठ्यक्रममा आधारित शिक्षण तथा सिकाइ कार्यक्रम।',
    order: 1,
    active: true,
  },
  {
    id: 'plant-science',
    nameEn: 'Plant Science',
    nameNe: 'बाली विज्ञान (Plant Science)',
    level: 'Technical & Secondary (Classes 9–12)',
    stream: 'Plant Science',
    affiliation: 'National Curriculum / NEB Technical Stream',
    descriptionEn:
      'Hands-on Plant Science faculty for Classes 9, 10, 11, and 12 combining agronomy, horticulture, soil science, and practical field studies.',
    descriptionNe:
      'कक्षा ९, १०, ११ र १२ का विद्यार्थीहरूका लागि प्रयोगात्मक बाली विज्ञान, बागवानी र कृषि शिक्षा कार्यक्रम।',
    order: 2,
    active: true,
  },
  {
    id: 'pure-science',
    nameEn: 'Pure Science',
    nameNe: 'विज्ञान संकाय (Pure Science)',
    level: 'Higher Secondary (Classes 11–12)',
    stream: 'Pure Science',
    affiliation: 'National Examinations Board (NEB), Nepal',
    descriptionEn:
      'NEB-affiliated Pure Science faculty for Classes 11 and 12 focusing on Physics, Chemistry, Biology, Mathematics, and laboratory inquiry.',
    descriptionNe:
      'राष्ट्रिय परीक्षा बोर्ड (NEB) बाट मान्यता प्राप्त कक्षा ११ र १२ को शुद्ध विज्ञान (भौतिक, रसायन, जीव विज्ञान र गणित) संकाय।',
    order: 3,
    active: true,
  },
  {
    id: 'plus2-humanities',
    nameEn: '+2 Humanities',
    nameNe: '+२ मानविकी',
    level: 'Higher Secondary (Grades 11–12)',
    stream: 'Humanities',
    affiliation: 'National Examinations Board (NEB), Nepal',
    descriptionEn:
      'NEB-affiliated Grades 11 and 12 Humanities stream designed to build strong analytical, social science, language, and civic understanding.',
    descriptionNe:
      'राष्ट्रिय परीक्षा बोर्ड (NEB) बाट मान्यता प्राप्त कक्षा ११ र १२ को मानविकी संकाय।',
    order: 4,
    active: true,
  },
  {
    id: 'plus2-management',
    nameEn: '+2 Management',
    nameNe: '+२ व्यवस्थापन',
    level: 'Higher Secondary (Grades 11–12)',
    stream: 'Management',
    affiliation: 'National Examinations Board (NEB), Nepal',
    descriptionEn:
      'NEB-affiliated Grades 11 and 12 Management stream covering core accounting, business studies, economics, and organizational principles.',
    descriptionNe:
      'राष्ट्रिय परीक्षा बोर्ड (NEB) बाट मान्यता प्राप्त कक्षा ११ र १२ को व्यवस्थापन संकाय।',
    order: 5,
    active: true,
  },
  {
    id: 'plus2-education',
    nameEn: '+2 Education',
    nameNe: '+२ शिक्षाशास्त्र',
    level: 'Higher Secondary (Grades 11–12)',
    stream: 'Education',
    affiliation: 'National Examinations Board (NEB), Nepal',
    descriptionEn:
      'NEB-affiliated Grades 11 and 12 Education stream preparing future educators with foundations in pedagogy, child development, and subject instruction.',
    descriptionNe:
      'राष्ट्रिय परीक्षा बोर्ड (NEB) बाट मान्यता प्राप्त कक्षा ११ र १२ को शिक्षाशास्त्र संकाय।',
    order: 6,
    active: true,
  },
];

export const INITIAL_SLIDES: Slide[] = [
  {
    id: 'slide-campus',
    titleEn: 'Triveni Secondary School',
    titleNe: 'त्रिवेणी माध्यमिक विद्यालय',
    captionEn:
      'A community secondary school in Tallo Katari, Katari Municipality–4, Udayapur, offering Nursery to Grade 12 education affiliated with NEB Nepal.',
    captionNe:
      'तल्लो कटारी, कटारी नगरपालिका–४, उदयपुरमा अवस्थित नर्सरीदेखि कक्षा १२ सम्म पठनपाठन हुने सामुदायिक माध्यमिक विद्यालय।',
    imageUrl: ASSET_CAMPUS,
    ctaLabel: 'Explore Admissions',
    ctaLink: '/admissions',
    order: 1,
    published: true,
  },
  {
    id: 'slide-academics',
    titleEn: 'Focused Classroom Learning',
    titleNe: 'गुणस्तरीय कक्षाकोठा सिकाइ',
    captionEn:
      'Guiding students across Basic Education, Secondary Education (SEE), and Higher Secondary (+2 Humanities, Management, and Education).',
    captionNe:
      'आधारभूत तह, माध्यमिक तह (SEE) तथा कक्षा ११ र १२ मा मानविकी, व्यवस्थापन र शिक्षाशास्त्र संकाय।',
    imageUrl: ASSET_CLASSROOM,
    ctaLabel: 'View Academic Programs',
    ctaLink: '/academics',
    order: 2,
    published: true,
  },
  {
    id: 'slide-library',
    titleEn: 'Calm Environment for Reading & Inquiry',
    titleNe: 'अध्ययन र खोजको शान्त वातावरण',
    captionEn:
      'Access school notices, syllabus documents, academic calendars, and published examination results online.',
    captionNe:
      'विद्यालयका सूचना, पाठ्यक्रम, शैक्षिक क्यालेन्डर र प्रकाशित नतिजाहरू अनलाइनबाटै हेर्नुहोस्।',
    imageUrl: ASSET_LIBRARY,
    ctaLabel: 'Browse Notices & Downloads',
    ctaLink: '/notices',
    order: 3,
    published: true,
  },
];

export const INITIAL_HOMEPAGE_SECTIONS: HomepageSection[] = [
  { id: 'sec-hero', type: 'hero', titleEn: 'Hero Banner Slider', titleNe: 'मुख्य ब्यानर', subtitleEn: 'Full-width institutional photography slider.', subtitleNe: '', backgroundStyle: 'white', order: 1, visible: true },
  { id: 'sec-principal', type: 'principal', titleEn: "Principal's Welcome", titleNe: 'प्रधानाध्यापकको सन्देश', subtitleEn: 'Official message from the Office of the Principal.', subtitleNe: 'प्रधानाध्यापकको कार्यालयबाट आधिकारिक सन्देश।', backgroundStyle: 'white', order: 2, visible: true },
  { id: 'sec-about', type: 'about', titleEn: 'About Our School', titleNe: 'हाम्रो विद्यालयको परिचय', subtitleEn: 'Rooted in community partnership in Katari Municipality–4, Udayapur.', subtitleNe: 'कटारी नगरपालिका–४, उदयपुरको सामुदायिक सहकार्यमा आधारित विद्यालय।', buttonLabel: 'Read More', buttonLink: '/about', backgroundStyle: 'subtle', order: 3, visible: true },
  { id: 'sec-programs', type: 'programs', titleEn: 'Academic Programs', titleNe: 'शैक्षिक कार्यक्रमहरू', subtitleEn: 'Verified school levels and NEB-affiliated +2 streams.', subtitleNe: 'सञ्चालित तह तथा राष्ट्रिय परीक्षा बोर्ड (NEB) सम्बद्ध +२ संकायहरू।', buttonLabel: 'View Curriculum', buttonLink: '/academics', backgroundStyle: 'white', order: 4, visible: true },
  { id: 'sec-why', type: 'whyChoose', titleEn: 'Why Choose Triveni Secondary School', titleNe: 'त्रिवेणी माध्यमिक विद्यालय किन रोज्ने', subtitleEn: 'Editable pillars of educational quality approved by the school administration.', subtitleNe: 'विद्यालय प्रशासनद्वारा स्वीकृत गुणस्तरीय शिक्षाका आधारहरू।', backgroundStyle: 'subtle', order: 5, visible: true },
  { id: 'sec-stats', type: 'stats', titleEn: 'School At a Glance', titleNe: 'तथ्याङ्कमा विद्यालय', subtitleEn: 'Live counts retrieved directly from the school database.', subtitleNe: 'विद्यालयको डाटाबेसबाट प्राप्त प्रत्यक्ष तथ्याङ्क।', backgroundStyle: 'forest', order: 6, visible: true },
  { id: 'sec-notices', type: 'notices', titleEn: 'Latest Notices', titleNe: 'ताजा सूचनाहरू', subtitleEn: 'Published announcements, examination schedules, and admission alerts.', subtitleNe: 'प्रकाशित सूचना, परीक्षा तालिका र भर्ना जानकारी।', buttonLabel: 'All Notices', buttonLink: '/notices', backgroundStyle: 'white', order: 7, visible: true },
  { id: 'sec-events', type: 'events', titleEn: 'Events & Activities', titleNe: 'कार्यक्रम र गतिविधिहरू', subtitleEn: 'Academic calendar, sports, cultural gatherings, and parent-teacher meetings.', subtitleNe: 'शैक्षिक क्यालेन्डर, खेलकुद र सांस्कृतिक कार्यक्रम।', buttonLabel: 'View Calendar', buttonLink: '/events', backgroundStyle: 'subtle', order: 8, visible: true },
  { id: 'sec-gallery', type: 'gallery', titleEn: 'Photo & Video Gallery', titleNe: 'फोटो तथा भिडियो ग्यालेरी', subtitleEn: 'Moments from campus life and community learning.', subtitleNe: 'विद्यालय जीवन र सिकाइका झलकहरू।', buttonLabel: 'Open Gallery', buttonLink: '/gallery', backgroundStyle: 'white', order: 9, visible: true },
  { id: 'sec-downloads', type: 'downloads', titleEn: 'Downloads', titleNe: 'डाउनलोड केन्द्र', subtitleEn: 'Official forms, syllabi, routines, and published documents.', subtitleNe: 'आधिकारिक फारम, पाठ्यक्रम र सूचनाहरू।', buttonLabel: 'Download Center', buttonLink: '/downloads', backgroundStyle: 'subtle', order: 10, visible: true },
  { id: 'sec-contact', type: 'contact', titleEn: 'Contact & Visit Us', titleNe: 'सम्पर्क र ठेगाना', subtitleEn: 'Tallo Katari, Katari Municipality–4, Udayapur District, Koshi Province, Nepal.', subtitleNe: 'तल्लो कटारी, कटारी नगरपालिका–४, उदयपुर।', backgroundStyle: 'white', order: 11, visible: true },
];

export const SYSTEM_ROLES: RoleDefinition[] = [
  { id: 'super_admin', name: 'Super Administrator', description: 'Full system access including security, roles, backups, and settings.', permissions: ['*'], isSystem: true },
  { id: 'principal', name: 'Principal', description: 'Academic oversight, students, teachers, results, notices, and reports.', permissions: ['dashboard', 'website', 'notices', 'academics', 'students', 'teachers', 'staff', 'attendance', 'exams', 'results', 'admissions', 'finance', 'scholarships', 'reports', 'logs'], isSystem: true },
  { id: 'school_admin', name: 'School Administrator', description: 'General administration and full website management.', permissions: ['dashboard', 'website', 'notices', 'academics', 'students', 'teachers', 'staff', 'admissions', 'events', 'gallery', 'downloads', 'messages', 'reports'], isSystem: true },
  { id: 'teacher', name: 'Teacher', description: 'Attendance, marks entry, and assigned academic records.', permissions: ['dashboard', 'attendance', 'exams', 'marks', 'students_read'], isSystem: true },
  { id: 'accountant', name: 'Accountant', description: 'Fee categories, student fee ledgers, payments, and receipts (NPR).', permissions: ['dashboard', 'finance', 'reports'], isSystem: true },
  { id: 'exam_controller', name: 'Examination Controller', description: 'Examinations, mark verification, GPA processing, and result publication.', permissions: ['dashboard', 'exams', 'results', 'reports'], isSystem: true },
  { id: 'content_editor', name: 'Content Editor', description: 'Pages, homepage builder, notices, slider, events, gallery, downloads.', permissions: ['dashboard', 'website', 'notices', 'events', 'gallery', 'downloads'], isSystem: true },
  { id: 'dept_head', name: 'Department / Section Head', description: 'Academic department coordination, teachers, attendance, and subjects.', permissions: ['dashboard', 'academics', 'attendance', 'exams'], isSystem: true },
];
