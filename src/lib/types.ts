export type UserRole =
  | 'super_admin'
  | 'principal'
  | 'school_admin'
  | 'teacher'
  | 'accountant'
  | 'exam_controller'
  | 'content_editor'
  | 'dept_head'
  | 'student'
  | 'parent';

export type Language = 'en' | 'ne';

export interface SchoolSettings {
  id?: string;
  nameEn: string;
  nameNe: string;
  schoolCode: string;
  schoolType: string;
  affiliation: string;
  levels: string;
  principalName: string;
  principalNameNe: string;
  principalPhotoUrl: string;
  principalMessageEn: string;
  principalMessageNe: string;
  addressEn: string;
  addressNe: string;
  municipality: string;
  ward: string;
  district: string;
  province: string;
  country: string;
  email: string;
  phone: string;
  establishedDate: string;
  logoUrl: string;
  faviconUrl?: string;
  mapEmbedUrl: string;
  directionsUrl: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  instagramUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  headerLayout: 'classic' | 'compact';
  footerNoteEn: string;
  footerNoteNe: string;
  tickerEnabled: boolean;
  tickerSpeedSeconds: number;
  seoTitle: string;
  seoDescription: string;
  graduatesCount?: number | null;
  yearsOfService?: number | null;
  updatedAt?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoUrl?: string;
  role: UserRole;
  active: boolean;
  assignedClasses?: string[];
  linkedStudentId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface RoleDefinition {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  isSystem?: boolean;
  updatedAt?: string;
}

export interface NavigationItem {
  id: string;
  labelEn: string;
  labelNe: string;
  path: string;
  order: number;
  visible: boolean;
  parentId?: string;
  updatedAt?: string;
}

export type HomepageSectionType =
  | 'hero'
  | 'principal'
  | 'about'
  | 'programs'
  | 'whyChoose'
  | 'stats'
  | 'notices'
  | 'events'
  | 'gallery'
  | 'downloads'
  | 'contact'
  | 'custom';

export interface HomepageSection {
  id: string;
  type: HomepageSectionType;
  titleEn: string;
  titleNe: string;
  subtitleEn: string;
  subtitleNe: string;
  buttonLabel?: string;
  buttonLink?: string;
  imageUrl?: string;
  backgroundStyle: 'white' | 'subtle' | 'forest' | 'navy';
  order: number;
  visible: boolean;
  updatedAt?: string;
}

export interface Slide {
  id: string;
  titleEn: string;
  titleNe: string;
  captionEn: string;
  captionNe: string;
  imageUrl: string;
  ctaLabel: string;
  ctaLink: string;
  order: number;
  published: boolean;
  updatedAt?: string;
}

export interface AcademicProgram {
  id: string;
  nameEn: string;
  nameNe: string;
  level: string;
  stream?: string;
  affiliation: string;
  descriptionEn: string;
  descriptionNe: string;
  order: number;
  active: boolean;
}

export interface CmsPage {
  id: string;
  slug: string;
  titleEn: string;
  titleNe: string;
  category: 'about' | 'academic' | 'general';
  excerptEn?: string;
  contentEn: string;
  contentNe: string;
  imageUrl?: string;
  attachmentUrl?: string;
  attachmentName?: string;
  videoUrl?: string;
  published: boolean;
  order: number;
  updatedAt?: string;
}

export const NOTICE_CATEGORIES = [
  'General Notices',
  'Admission Notices',
  'Examination Notices',
  'Result Notices',
  'Holiday Notices',
  'Scholarship Notices',
  'Vacancy Notices',
  'Parent Notices',
  'Meeting Notices',
  'Events',
  'Government Notices',
  'Other Notices',
] as const;

export interface Notice {
  id: string;
  titleEn: string;
  titleNe: string;
  category: string;
  body: string;
  attachmentUrl?: string;
  attachmentName?: string;
  imageUrl?: string;
  publishDate: string;
  publishDateBs: string;
  expiryDate?: string;
  pinned: boolean;
  showInTicker: boolean;
  published: boolean;
  updatedAt?: string;
}

export interface AcademicSession {
  id: string;
  name: string;
  yearBs: string;
  startDateAd: string;
  endDateAd: string;
  isCurrent: boolean;
}

export interface ClassRoom {
  id: string;
  name: string;
  level: string;
  stream?: string;
  sections: string[];
  classTeacher?: string;
  order: number;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  nameNe?: string;
  grade: string;
  stream?: string;
  fullMarks: number;
  passMarks: number;
  creditHour?: number;
}

export interface ParentGuardianRecord {
  id: string;
  fatherName?: string;
  motherName?: string;
  guardianName?: string;
  contactNumber: string;
  email?: string;
  permanentAddress?: string;
  relationship: string;
}

export interface Student {
  id: string;
  admissionNo: string;
  studentId: string;
  symbolNo?: string;
  fullName: string;
  nameNe?: string;
  gender: 'Male' | 'Female' | 'Other';
  dobAd?: string;
  dobBs?: string;
  photoUrl?: string;
  address?: string;
  contactNumber?: string;
  municipality?: string;
  ward?: string;
  district?: string;
  province?: string;
  faculty?: string;
  guardianName: string;
  guardianPhone: string;
  parentEmail?: string;
  emergencyContact?: string;
  parents?: ParentGuardianRecord[];
  admissionDate?: string;
  session: string;
  academicYear?: string;
  grade: string;
  section?: string;
  rollNo?: string;
  previousSchool?: string;
  linkedUserId?: string;
  studentCodeHash?: string;
  parentCodeHash?: string;
  studentCodeActive?: boolean;
  parentCodeActive?: boolean;
  enrollmentStatus?: 'Enrolled' | 'Active' | 'Transferred' | 'Graduated' | 'Archived';
  status: 'Active' | 'Transferred' | 'Graduated' | 'Archived';
  updatedAt?: string;
}

export interface StudentCredentials {
  studentDocId: string;
  studentId: string;
  fullName: string;
  faculty: string;
  grade: string;
  studentCode: string;
  studentCodeHash: string;
  studentCodeActive: boolean;
  parentCode: string;
  parentCodeHash: string;
  parentCodeActive: boolean;
  updatedAt: string;
}

export interface PortalCodeRecord {
  codeHash: string;
  role: 'student' | 'parent';
  active: boolean;
  studentDocId: string;
  studentId: string;
  admissionNo?: string;
  symbolNo?: string;
  fullName: string;
  nameNe?: string;
  photoUrl?: string;
  gender: string;
  dobAd?: string;
  dobBs?: string;
  address?: string;
  contactNumber?: string;
  faculty: string;
  grade: string;
  section?: string;
  rollNo?: string;
  academicYear?: string;
  enrollmentStatus: string;
  parents?: ParentGuardianRecord[];
  guardianName?: string;
  guardianPhone?: string;
  updatedAt: string;
}

export interface Teacher {
  id: string;
  fullName: string;
  nameNe?: string;
  photoUrl?: string;
  designation: string;
  subject?: string;
  qualification?: string;
  experience?: string;
  phone?: string;
  email?: string;
  appointmentDate?: string;
  department?: string;
  assignedClasses?: string;
  status: 'Active' | 'On Leave' | 'Archived';
  isPublic: boolean;
  order?: number;
  updatedAt?: string;
}

export interface StaffMember {
  id: string;
  fullName: string;
  photoUrl?: string;
  designation: string;
  department?: string;
  phone?: string;
  email?: string;
  appointmentDate?: string;
  status: 'Active' | 'On Leave' | 'Archived';
  isPublic: boolean;
  updatedAt?: string;
}

export interface SmcMember {
  id: string;
  fullName: string;
  position: string;
  positionNe?: string;
  tenure?: string;
  photoUrl?: string;
  isPublic: boolean;
  order: number;
}

export interface AttendanceRecord {
  id: string;
  targetType: 'student' | 'teacher';
  targetId: string;
  targetName: string;
  grade?: string;
  section?: string;
  dateAd: string;
  dateBs: string;
  status: 'Present' | 'Absent' | 'Late' | 'Leave';
  remarks?: string;
  studentEmail?: string;
  parentEmail?: string;
  recordedBy?: string;
  updatedAt?: string;
}

export interface Examination {
  id: string;
  name: string;
  type: 'First Terminal' | 'Second Terminal' | 'Third Terminal' | 'Final' | 'SEE' | 'Grade 11' | 'Grade 12' | 'Other';
  session: string;
  grade: string;
  startDateAd: string;
  startDateBs: string;
  published: boolean;
  routineUrl?: string;
}

export interface SubjectMark {
  subjectName: string;
  subjectCode?: string;
  fullMarks: number;
  passMarks: number;
  obtainedMarks: number;
  gradeLetter: string;
  gradePoint: number;
  remarks?: string;
}

export interface MarkRecord {
  id: string;
  examId: string;
  examName: string;
  session: string;
  grade: string;
  section?: string;
  studentId: string;
  symbolNo: string;
  studentName: string;
  subjects: SubjectMark[];
  totalObtained: number;
  totalFull: number;
  percentage: number;
  gpa: number;
  overallGrade: string;
  published: boolean;
  updatedAt?: string;
}

export interface PublishedResult {
  id: string;
  examId: string;
  examName: string;
  session: string;
  grade: string;
  symbolNo: string;
  studentName: string;
  subjects: SubjectMark[];
  totalObtained: number;
  totalFull: number;
  percentage: number;
  gpa: number;
  overallGrade: string;
  remarks?: string;
  published: boolean;
  publishedAt: string;
}

export interface AdmissionApplication {
  id: string;
  applicationNo: string;
  applicantName: string;
  nameNe?: string;
  gender: 'Male' | 'Female' | 'Other';
  dobAd?: string;
  dobBs?: string;
  applyingGrade: string;
  stream?: string;
  previousSchool?: string;
  previousGpa?: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail?: string;
  address: string;
  photoUrl?: string;
  documentUrl?: string;
  status: 'Submitted' | 'Under Review' | 'Pending Documents' | 'Approved' | 'Rejected';
  remarks?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface FeeCategory {
  id: string;
  name: string;
  grade: string;
  amountNpr: number;
  frequency: 'One-time' | 'Monthly' | 'Annual' | 'Term';
}

export interface FeeRecord {
  id: string;
  studentId: string;
  studentName: string;
  grade: string;
  parentEmail?: string;
  categoryName: string;
  amountDueNpr: number;
  amountPaidNpr: number;
  dueDateAd: string;
  status: 'Unpaid' | 'Partial' | 'Paid';
  session: string;
  updatedAt?: string;
}

export interface PaymentRecord {
  id: string;
  receiptNo: string;
  feeRecordId: string;
  studentId: string;
  studentName: string;
  amountNpr: number;
  method: 'Cash' | 'Bank Transfer' | 'Cheque' | 'eSewa (Pending Verification)' | 'Khalti (Pending Verification)';
  paymentDateAd: string;
  paymentDateBs: string;
  notes?: string;
  recordedBy: string;
}

export interface Scholarship {
  id: string;
  title: string;
  category: 'Merit-based' | 'Need-based' | 'Community' | 'Government';
  eligibility: string;
  amountNpr?: number;
  deadlineAd?: string;
  deadlineBs?: string;
  description: string;
  recipientCount?: number;
  isPublic: boolean;
}

export interface SchoolEvent {
  id: string;
  titleEn: string;
  titleNe?: string;
  category: 'Academic' | 'Sports' | 'Cultural' | 'Tour' | 'Competition' | 'Meeting' | 'Holiday' | 'Examination';
  dateAd: string;
  dateBs: string;
  time?: string;
  venue?: string;
  description: string;
  imageUrl?: string;
  published: boolean;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  category: string;
  description?: string;
  coverUrl?: string;
  published: boolean;
  order: number;
}

export interface MediaItem {
  id: string;
  albumId?: string;
  title: string;
  type: 'image' | 'video' | 'youtube' | 'document';
  url: string;
  caption?: string;
  category?: string;
  published: boolean;
  order?: number;
  createdAt?: string;
}

export const DOWNLOAD_CATEGORIES = [
  'Admission Forms',
  'School Forms',
  'Examination Documents',
  'Academic Calendar',
  'Class Routine',
  'Syllabus',
  'Notices',
  'Annual Reports',
  'Publications',
  'Other Documents',
] as const;

export interface DownloadItem {
  id: string;
  title: string;
  category: string;
  fileUrl: string;
  fileName?: string;
  fileType: string;
  description?: string;
  publishDate: string;
  published: boolean;
}

export interface ContactMessage {
  id: string;
  senderName: string;
  email?: string;
  phone?: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'notice' | 'admission' | 'exam' | 'result' | 'event' | 'admin';
  targetRole?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  module: string;
  details: string;
  timestamp: string;
}
