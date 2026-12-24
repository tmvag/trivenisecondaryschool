import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  where,
  QueryConstraint,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  db,
  handleFirestoreError,
  OperationType,
  storage,
} from './firebase';
import { INITIAL_SCHOOL_SETTINGS } from './defaults';
import { SchoolSettings } from './types';

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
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

export async function uploadSchoolFile(
  file: File,
  folder: `admissions/${string}`,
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

export { orderBy, where };
