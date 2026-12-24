import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  QueryConstraint,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import * as XLSX from 'xlsx';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  storage,
} from './firebase';
import {
  INITIAL_HOMEPAGE_SECTIONS,
  INITIAL_NAVIGATION,
  INITIAL_PROGRAMS,
  INITIAL_SCHOOL_SETTINGS,
  INITIAL_SLIDES,
  SYSTEM_ROLES,
} from './defaults';
import { ActivityLog, SchoolSettings } from './types';

export function sanitizeId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || `id-${Date.now()}`;
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export async function listCollection<T>(
  colName: string,
  constraints: QueryConstraint[] = [],
  maxDocs = 100,
): Promise<T[]> {
  try {
    const q = query(collection(db, colName), ...constraints, limit(maxDocs));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as T);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, colName);
  }
}

export async function listPublicCollection<T>(
  colName: string,
  constraints: QueryConstraint[] = [],
  maxDocs = 60,
): Promise<T[]> {
  try {
    const q = query(collection(db, colName), ...constraints, limit(maxDocs));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as T);
  } catch (err) {
    console.warn(`Public read skipped/unavailable for ${colName}:`, err);
    return [];
  }
}

export async function getDocument<T>(colName: string, id: string): Promise<T | null> {
  try {
    const snap = await getDoc(doc(db, colName, id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Record<string, unknown>) } as T;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `${colName}/${id}`);
  }
}

export async function saveDocument<T extends object>(
  colName: string,
  id: string,
  data: T,
  merge = true,
): Promise<void> {
  try {
    const payload = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, colName, id), payload, { merge });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${colName}/${id}`);
  }
}

export async function patchDocument(
  colName: string,
  id: string,
  data: Record<string, unknown>,
): Promise<void> {
  try {
    await updateDoc(doc(db, colName, id), {
      ...data,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${colName}/${id}`);
  }
}

export async function removeDocument(colName: string, id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, colName, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${colName}/${id}`);
  }
}

export async function countCollection(
  colName: string,
  constraints: QueryConstraint[] = [],
): Promise<number> {
  try {
    const q = query(collection(db, colName), ...constraints);
    const snap = await getCountFromServer(q);
    return snap.data().count;
  } catch {
    return 0;
  }
}

export async function logActivity(module: string, action: string, details: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const log: ActivityLog = {
    id: generateId('log'),
    actorUid: user.uid,
    actorEmail: user.email || 'unknown',
    module,
    action,
    details: details.slice(0, 500),
    timestamp: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'activityLogs', log.id), log);
  } catch (err) {
    console.warn('Activity log write skipped:', err);
  }
}

export async function uploadSchoolFile(
  file: File,
  folder: 'public/media' | 'public/notices' | 'public/downloads' | 'public/branding' | 'private/students' | `admissions/${string}`,
): Promise<{ url: string; name: string; type: string }> {
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('File exceeds the 15 MB upload limit.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `${folder}/${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type || 'application/octet-stream' });
  const url = await getDownloadURL(storageRef);
  return { url, name: file.name, type: file.type || 'file' };
}

// Explicit admin-triggered initialization of official Triveni Secondary School defaults ONLY.
// Zero fake students, zero fake teachers, zero invented contact info.
export async function initializeOfficialSchoolDefaults(): Promise<void> {
  const batch = writeBatch(db);
  const now = new Date().toISOString();

  batch.set(doc(db, 'schoolSettings', 'main'), { ...INITIAL_SCHOOL_SETTINGS, updatedAt: now }, { merge: true });

  for (const nav of INITIAL_NAVIGATION) {
    batch.set(doc(db, 'navigation', nav.id), { ...nav, updatedAt: now }, { merge: true });
  }

  for (const sec of INITIAL_HOMEPAGE_SECTIONS) {
    batch.set(doc(db, 'homepageSections', sec.id), { ...sec, updatedAt: now }, { merge: true });
  }

  for (const prog of INITIAL_PROGRAMS) {
    batch.set(doc(db, 'programs', prog.id), { ...prog, updatedAt: now }, { merge: true });
  }

  for (const slide of INITIAL_SLIDES) {
    batch.set(doc(db, 'sliders', slide.id), { ...slide, updatedAt: now }, { merge: true });
  }

  for (const role of SYSTEM_ROLES) {
    batch.set(doc(db, 'roles', role.id), { ...role, updatedAt: now }, { merge: true });
  }

  await batch.commit();
  await logActivity('Firebase Setup', 'INITIALIZE_DEFAULTS', 'Initialized official Triveni Secondary School configuration, navigation, homepage builder, programs, sliders, and RBAC roles.');
}

export async function fetchPublicSchoolSettings(): Promise<SchoolSettings> {
  try {
    const snap = await getDoc(doc(db, 'schoolSettings', 'main'));
    if (snap.exists()) {
      return { ...INITIAL_SCHOOL_SETTINGS, ...(snap.data() as Partial<SchoolSettings>) };
    }
  } catch (err) {
    console.warn('Using initial school settings while Firestore document is uninitialized:', err);
  }
  return INITIAL_SCHOOL_SETTINGS;
}

export function exportRowsToExcel(rows: Record<string, unknown>[], filename: string, sheetName = 'Sheet1'): void {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export async function parseExcelOrCsv(file: File): Promise<Record<string, unknown>[]> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const firstSheet = wb.SheetNames[0];
  if (!firstSheet) return [];
  const ws = wb.Sheets[firstSheet];
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
}

export function downloadJsonBackup(data: Record<string, unknown>, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export { orderBy, where };
