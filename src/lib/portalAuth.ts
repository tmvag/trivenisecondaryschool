import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { PortalCodeRecord, Student, StudentCredentials } from './types';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const SESSION_KEY_STUDENT = 'tss_portal_student_session';
const SESSION_KEY_PARENT = 'tss_portal_parent_session';

export function generateLoginCode(role: 'student' | 'parent'): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let raw = '';
  for (let i = 0; i < bytes.length; i++) {
    raw += ALPHABET[bytes[i] % ALPHABET.length];
  }
  const prefix = role === 'student' ? 'S' : 'P';
  return `TSS-${prefix}-${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
}

export function normalizePortalCode(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, '');
}

export async function hashPortalCode(rawCode: string): Promise<string> {
  const normalized = normalizePortalCode(rawCode);
  const data = new TextEncoder().encode(normalized);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function buildPortalProjection(
  student: Student,
  codeHash: string,
  role: 'student' | 'parent',
  active: boolean,
): PortalCodeRecord {
  return {
    codeHash,
    role,
    active,
    studentDocId: student.id,
    studentId: student.studentId,
    admissionNo: student.admissionNo || '',
    symbolNo: student.symbolNo || '',
    fullName: student.fullName,
    nameNe: student.nameNe || '',
    photoUrl: student.photoUrl || '',
    gender: student.gender,
    dobAd: student.dobAd || '',
    dobBs: student.dobBs || '',
    address: student.address || '',
    contactNumber: student.contactNumber || '',
    faculty: student.faculty || 'General (School Level)',
    grade: student.grade,
    section: student.section || 'A',
    rollNo: student.rollNo || '',
    academicYear: student.academicYear || student.session || '2082 BS',
    enrollmentStatus: student.enrollmentStatus || student.status || 'Active',
    parents: student.parents || [],
    guardianName: student.guardianName || '',
    guardianPhone: student.guardianPhone || '',
    updatedAt: new Date().toISOString(),
  };
}

export async function provisionOrSyncStudentCodes(
  student: Student,
  existingCreds?: StudentCredentials | null,
): Promise<StudentCredentials> {
  const studentCode = existingCreds?.studentCode || generateLoginCode('student');
  const parentCode = existingCreds?.parentCode || generateLoginCode('parent');
  const studentCodeHash = await hashPortalCode(studentCode);
  const parentCodeHash = await hashPortalCode(parentCode);
  const studentCodeActive = existingCreds ? existingCreds.studentCodeActive : true;
  const parentCodeActive = existingCreds ? existingCreds.parentCodeActive : true;
  const now = new Date().toISOString();

  const creds: StudentCredentials = {
    studentDocId: student.id,
    studentId: student.studentId,
    fullName: student.fullName,
    faculty: student.faculty || 'General (School Level)',
    grade: student.grade,
    studentCode,
    studentCodeHash,
    studentCodeActive,
    parentCode,
    parentCodeHash,
    parentCodeActive,
    updatedAt: now,
  };

  await setDoc(doc(db, 'studentCredentials', student.id), creds);
  await setDoc(
    doc(db, 'portalCodes', studentCodeHash),
    buildPortalProjection(student, studentCodeHash, 'student', studentCodeActive),
  );
  await setDoc(
    doc(db, 'portalCodes', parentCodeHash),
    buildPortalProjection(student, parentCodeHash, 'parent', parentCodeActive),
  );
  await setDoc(
    doc(db, 'students', student.id),
    {
      studentCodeHash,
      parentCodeHash,
      studentCodeActive,
      parentCodeActive,
      updatedAt: now,
    },
    { merge: true },
  );

  return creds;
}

export async function regenerateSingleCode(
  student: Student,
  creds: StudentCredentials,
  role: 'student' | 'parent',
): Promise<StudentCredentials> {
  const oldHash = role === 'student' ? creds.studentCodeHash : creds.parentCodeHash;
  const newCode = generateLoginCode(role);
  const newHash = await hashPortalCode(newCode);
  const now = new Date().toISOString();

  // Immediately delete old hash so revoked code stops working instantaneously
  if (oldHash && oldHash !== newHash) {
    try {
      await deleteDoc(doc(db, 'portalCodes', oldHash));
    } catch {
      // ignore if already removed
    }
  }

  const nextCreds: StudentCredentials = {
    ...creds,
    ...(role === 'student'
      ? { studentCode: newCode, studentCodeHash: newHash, studentCodeActive: true }
      : { parentCode: newCode, parentCodeHash: newHash, parentCodeActive: true }),
    updatedAt: now,
  };

  await setDoc(doc(db, 'studentCredentials', student.id), nextCreds);
  await setDoc(
    doc(db, 'portalCodes', newHash),
    buildPortalProjection(student, newHash, role, true),
  );
  await setDoc(
    doc(db, 'students', student.id),
    role === 'student'
      ? { studentCodeHash: newHash, studentCodeActive: true, updatedAt: now }
      : { parentCodeHash: newHash, parentCodeActive: true, updatedAt: now },
    { merge: true },
  );

  return nextCreds;
}

export async function togglePortalCodeActive(
  student: Student,
  creds: StudentCredentials,
  role: 'student' | 'parent',
  nextActive: boolean,
): Promise<StudentCredentials> {
  const hash = role === 'student' ? creds.studentCodeHash : creds.parentCodeHash;
  const now = new Date().toISOString();
  const nextCreds: StudentCredentials = {
    ...creds,
    ...(role === 'student'
      ? { studentCodeActive: nextActive }
      : { parentCodeActive: nextActive }),
    updatedAt: now,
  };

  await setDoc(doc(db, 'studentCredentials', student.id), nextCreds);
  await setDoc(
    doc(db, 'portalCodes', hash),
    buildPortalProjection(student, hash, role, nextActive),
  );
  await setDoc(
    doc(db, 'students', student.id),
    role === 'student'
      ? { studentCodeActive: nextActive, updatedAt: now }
      : { parentCodeActive: nextActive, updatedAt: now },
    { merge: true },
  );

  return nextCreds;
}

export async function deleteStudentAndCodes(
  studentId: string,
  creds?: StudentCredentials | null,
): Promise<void> {
  if (creds?.studentCodeHash) {
    await deleteDoc(doc(db, 'portalCodes', creds.studentCodeHash)).catch(() => {});
  }
  if (creds?.parentCodeHash) {
    await deleteDoc(doc(db, 'portalCodes', creds.parentCodeHash)).catch(() => {});
  }
  await deleteDoc(doc(db, 'studentCredentials', studentId)).catch(() => {});
  await deleteDoc(doc(db, 'students', studentId));
}

export async function verifyAndSignInWithCode(
  rawCode: string,
  expectedRole: 'student' | 'parent',
): Promise<PortalCodeRecord> {
  const normalized = normalizePortalCode(rawCode);
  if (normalized.length < 6) {
    throw new Error('Please enter a valid login code.');
  }
  const codeHash = await hashPortalCode(normalized);
  const snap = await getDoc(doc(db, 'portalCodes', codeHash));
  if (!snap.exists()) {
    throw new Error('Invalid or deactivated code. Please contact the school administration.');
  }
  const record = snap.data() as PortalCodeRecord;
  if (!record.active) {
    throw new Error('This access code has been deactivated.');
  }
  if (record.role !== expectedRole) {
    throw new Error(
      expectedRole === 'student'
        ? 'That code belongs to a Parent account. Please use the Parent Portal.'
        : 'That code belongs to a Student account. Please use the Student Portal.',
    );
  }
  sessionStorage.setItem(
    expectedRole === 'student' ? SESSION_KEY_STUDENT : SESSION_KEY_PARENT,
    JSON.stringify({ codeHash, loggedInAt: new Date().toISOString() }),
  );
  return record;
}

export async function restorePortalSession(
  role: 'student' | 'parent',
): Promise<PortalCodeRecord | null> {
  const key = role === 'student' ? SESSION_KEY_STUDENT : SESSION_KEY_PARENT;
  const raw = sessionStorage.getItem(key);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { codeHash: string };
    if (!parsed.codeHash) return null;
    const snap = await getDoc(doc(db, 'portalCodes', parsed.codeHash));
    if (!snap.exists()) {
      sessionStorage.removeItem(key);
      return null;
    }
    const record = snap.data() as PortalCodeRecord;
    if (!record.active || record.role !== role) {
      sessionStorage.removeItem(key);
      return null;
    }
    return record;
  } catch {
    sessionStorage.removeItem(key);
    return null;
  }
}

export function clearPortalSession(role: 'student' | 'parent'): void {
  sessionStorage.removeItem(role === 'student' ? SESSION_KEY_STUDENT : SESSION_KEY_PARENT);
}
