import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  KeyRound,
  Plus,
  Power,
  Printer,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { SafeImage } from '../../../components/SafeImage';
import { useApp } from '../../../contexts/AppContext';
import { adToBs, todayAd } from '../../../lib/bsCalendar';
import {
  exportRowsToExcel,
  generateId,
  listCollection,
  logActivity,
  parseExcelOrCsv,
  removeDocument,
  saveDocument,
  uploadSchoolFile,
} from '../../../lib/db';
import { FACULTY_OPTIONS } from '../../../lib/defaults';
import {
  deleteStudentAndCodes,
  provisionOrSyncStudentCodes,
  regenerateSingleCode,
  togglePortalCodeActive,
} from '../../../lib/portalAuth';
import {
  AcademicProgram,
  AcademicSession,
  AttendanceRecord,
  ClassRoom,
  ParentGuardianRecord,
  StaffMember,
  Student,
  StudentCredentials,
  Subject,
  Teacher,
} from '../../../lib/types';

export function AcademicManagementModule() {
  const { programs, refreshPublicData, notify } = useApp();
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [sForm, setSForm] = useState<AcademicSession>({ id: '', name: '2082–2083 BS', yearBs: '2082', startDateAd: todayAd(), endDateAd: '', isCurrent: true });
  const [pForm, setPForm] = useState<AcademicProgram>({ id: '', nameEn: '', nameNe: '', level: '', stream: '', affiliation: 'National Examinations Board (NEB), Nepal', descriptionEn: '', descriptionNe: '', order: programs.length + 1, active: true });

  const load = () => listCollection<AcademicSession>('academicSessions', [], 20).then(setSessions).catch(() => {});
  useEffect(() => { load(); }, []);

  const saveSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = sForm.id || generateId('sess');
    await saveDocument('academicSessions', id, { ...sForm, id });
    notify('Academic session saved.', 'success');
    load();
  };

  const saveProg = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = pForm.id || generateId('prog');
    await saveDocument('programs', id, { ...pForm, id });
    setPForm({ id: '', nameEn: '', nameNe: '', level: '', stream: '', affiliation: 'National Examinations Board (NEB), Nepal', descriptionEn: '', descriptionNe: '', order: programs.length + 1, active: true });
    await refreshPublicData();
    notify('Academic program saved.', 'success');
  };

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Academic Management</h1>

      <section className="space-y-4">
        <h2 className="font-semibold text-slate-900">Academic Sessions</h2>
        <form onSubmit={saveSession} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <input required placeholder="Session Name (e.g. 2082 BS)" value={sForm.name} onChange={(e) => setSForm({ ...sForm, name: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input placeholder="Year BS" value={sForm.yearBs} onChange={(e) => setSForm({ ...sForm, yearBs: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input type="date" value={sForm.startDateAd} onChange={(e) => setSForm({ ...sForm, startDateAd: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <button type="submit" className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg h-10 cursor-pointer">Save Session</button>
        </form>
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {sessions.length === 0 ? <p className="p-5 text-sm text-slate-500">No academic sessions configured yet.</p> : sessions.map((s) => (
            <div key={s.id} className="p-4 flex justify-between items-center text-sm">
              <span className="font-semibold">{s.name} ({s.yearBs} BS)</span>
              <button type="button" onClick={async () => { await removeDocument('academicSessions', s.id); load(); }} className="text-red-600 text-xs cursor-pointer">Delete</button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-semibold text-slate-900">Verified Academic Programs</h2>
        <form onSubmit={saveProg} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder="Program Name (English)" value={pForm.nameEn} onChange={(e) => setPForm({ ...pForm, nameEn: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input placeholder="Level" value={pForm.level} onChange={(e) => setPForm({ ...pForm, level: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input placeholder="Stream (optional)" value={pForm.stream} onChange={(e) => setPForm({ ...pForm, stream: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <textarea placeholder="Description" value={pForm.descriptionEn} onChange={(e) => setPForm({ ...pForm, descriptionEn: e.target.value })} className="sm:col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <button type="submit" className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg h-10 self-end cursor-pointer">Save Program</button>
        </form>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {programs.map((p) => (
            <div key={p.id} className="bg-white border border-slate-200 rounded-xl p-4 flex justify-between gap-4">
              <div><p className="font-semibold text-sm">{p.nameEn}</p><p className="text-xs text-slate-500">{p.level}</p></div>
              <button type="button" onClick={() => setPForm(p)} className="text-xs text-[#14532D] font-semibold cursor-pointer">Edit</button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function ClassManagerModule() {
  const { notify } = useApp();
  const [classes, setClasses] = useState<ClassRoom[]>([]);
  const [form, setForm] = useState({ id: '', name: '', level: 'Basic / Secondary', stream: '', sections: 'A,B' });

  const load = () => listCollection<ClassRoom>('classes', [], 50).then(setClasses).catch(() => {});
  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = form.id || generateId('cls');
    await saveDocument('classes', id, {
      id, name: form.name, level: form.level, stream: form.stream,
      sections: form.sections.split(',').map((x) => x.trim()).filter(Boolean),
      order: classes.length + 1,
    });
    setForm({ id: '', name: '', level: 'Basic / Secondary', stream: '', sections: 'A,B' });
    notify('Class saved.', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Class & Section Management</h1>
      <form onSubmit={save} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3">
        <input required placeholder="Grade (e.g. Grade 10)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input placeholder="Level" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input placeholder="Stream (optional)" value={form.stream} onChange={(e) => setForm({ ...form, stream: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input placeholder="Sections (A,B)" value={form.sections} onChange={(e) => setForm({ ...form, sections: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <button type="submit" className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">Save Class</button>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {classes.length === 0 ? <p className="p-6 text-sm text-slate-500">No classes created yet.</p> : classes.map((c) => (
          <div key={c.id} className="p-4 flex justify-between items-center text-sm">
            <div><span className="font-semibold">{c.name}</span> <span className="text-slate-500 text-xs">· {c.level} · Sections: {c.sections.join(', ')}</span></div>
            <button type="button" onClick={async () => { await removeDocument('classes', c.id); load(); }} className="text-red-600 text-xs cursor-pointer">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SubjectManagerModule() {
  const { notify } = useApp();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [form, setForm] = useState<Subject>({ id: '', code: '', name: '', grade: 'Grade 10', stream: '', fullMarks: 100, passMarks: 35 });

  const load = () => listCollection<Subject>('subjects', [], 100).then(setSubjects).catch(() => {});
  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = form.id || generateId('sub');
    await saveDocument('subjects', id, { ...form, id });
    setForm({ id: '', code: '', name: '', grade: 'Grade 10', stream: '', fullMarks: 100, passMarks: 35 });
    notify('Subject saved.', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Subject Management</h1>
      <form onSubmit={save} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-6 gap-3">
        <input required placeholder="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono" />
        <input required placeholder="Subject Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="sm:col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input required placeholder="Grade" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input type="number" placeholder="Full Marks" value={form.fullMarks} onChange={(e) => setForm({ ...form, fullMarks: Number(e.target.value) })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <button type="submit" className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">Save</button>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {subjects.length === 0 ? <p className="p-6 text-sm text-slate-500">No subjects added yet.</p> : subjects.map((s) => (
          <div key={s.id} className="p-4 flex justify-between items-center text-sm">
            <div><span className="font-mono text-xs text-[#14532D] mr-2">{s.code}</span><span className="font-semibold">{s.name}</span> <span className="text-xs text-slate-500">· {s.grade} · {s.fullMarks}/{s.passMarks}</span></div>
            <button type="button" onClick={async () => { await removeDocument('subjects', s.id); load(); }} className="text-red-600 text-xs cursor-pointer">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

const ALL_CLASSES = [
  'Nursery', 'LKG', 'UKG',
  'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8',
  'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12',
];

function emptyParentRecord(): ParentGuardianRecord {
  return {
    id: generateId('par'),
    fatherName: '',
    motherName: '',
    guardianName: '',
    contactNumber: '',
    email: '',
    permanentAddress: '',
    relationship: 'Parent',
  };
}

function emptyStudentForm(): Student {
  return {
    id: '',
    admissionNo: '',
    studentId: '',
    symbolNo: '',
    fullName: '',
    nameNe: '',
    gender: 'Male',
    dobAd: '',
    dobBs: '',
    photoUrl: '',
    address: '',
    contactNumber: '',
    faculty: 'General (School Level)',
    grade: 'Grade 10',
    section: 'A',
    rollNo: '',
    session: '2082 BS',
    academicYear: '2082 BS',
    guardianName: '',
    guardianPhone: '',
    parentEmail: '',
    parents: [emptyParentRecord()],
    enrollmentStatus: 'Active',
    status: 'Active',
  };
}

export function StudentManagerModule() {
  const { settings, notify } = useApp();
  const [students, setStudents] = useState<Student[]>([]);
  const [credsMap, setCredsMap] = useState<Record<string, StudentCredentials>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [facultyFilter, setFacultyFilter] = useState('All');
  const [classFilter, setClassFilter] = useState('All');
  const [copiedKey, setCopiedKey] = useState('');
  const [printStudent, setPrintStudent] = useState<Student | null>(null);
  const [form, setForm] = useState<Student>(emptyStudentForm());

  const load = async () => {
    setLoading(true);
    try {
      const [stuList, credList] = await Promise.all([
        listCollection<Student>('students', [], 250),
        listCollection<StudentCredentials & { id?: string }>('studentCredentials', [], 250).catch(() => []),
      ]);
      setStudents(stuList);
      const map: Record<string, StudentCredentials> = {};
      for (const c of credList) {
        const key = c.studentDocId || c.id || '';
        if (key) map[key] = { ...c, studentDocId: key };
      }
      setCredsMap(map);
    } catch {
      notify('Could not load student records.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const selectedFacultyObj = useMemo(
    () => FACULTY_OPTIONS.find((f) => f.name === form.faculty) || FACULTY_OPTIONS[0],
    [form.faculty],
  );

  const handleFacultyChange = (nextFaculty: string) => {
    const fObj = FACULTY_OPTIONS.find((f) => f.name === nextFaculty);
    const allowed = fObj?.allowedClasses || ALL_CLASSES;
    const nextGrade = allowed.includes(form.grade) ? form.grade : allowed[0];
    setForm((prev) => ({ ...prev, faculty: nextFaculty, grade: nextGrade }));
  };

  const handlePhotoUpload = async (file: File) => {
    setUploadingPhoto(true);
    try {
      const uploaded = await uploadSchoolFile(file, 'private/students');
      setForm((prev) => ({ ...prev, photoUrl: uploaded.url }));
      notify('Student photo uploaded.', 'success');
    } catch {
      notify('Photo upload failed. You can also paste an image URL.', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const updateParentRow = (idx: number, patch: Partial<ParentGuardianRecord>) => {
    setForm((prev) => {
      const list = [...(prev.parents && prev.parents.length > 0 ? prev.parents : [emptyParentRecord()])];
      list[idx] = { ...list[idx], ...patch };
      return { ...prev, parents: list };
    });
  };

  const addParentRow = () => {
    setForm((prev) => ({
      ...prev,
      parents: [...(prev.parents || []), emptyParentRecord()],
    }));
  };

  const removeParentRow = (idx: number) => {
    setForm((prev) => {
      const next = (prev.parents || []).filter((_, i) => i !== idx);
      return { ...prev, parents: next.length > 0 ? next : [emptyParentRecord()] };
    });
  };

  const copyCode = async (value: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      notify(`${label} copied to clipboard.`, 'success');
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      notify(`Copy failed. Code: ${value}`, 'info');
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) {
      notify('Student full name is required.', 'error');
      return;
    }
    setSaving(true);
    try {
      const id = form.id || generateId('stu');
      const generatedStudentId = form.studentId.trim() || `TSS-${new Date().getFullYear()}-${id.slice(-4).toUpperCase()}`;
      const cleanParents = (form.parents || []).filter(
        (p) => p.fatherName?.trim() || p.motherName?.trim() || p.guardianName?.trim() || p.contactNumber?.trim(),
      );
      const primaryParent = cleanParents[0];
      const fallbackGuardianName =
        primaryParent?.guardianName?.trim() ||
        primaryParent?.fatherName?.trim() ||
        primaryParent?.motherName?.trim() ||
        form.guardianName.trim() ||
        'Parent/Guardian';
      const fallbackGuardianPhone = primaryParent?.contactNumber?.trim() || form.guardianPhone.trim();
      const enrollmentStatus = form.enrollmentStatus || form.status || 'Active';
      const mappedStatus: Student['status'] =
        enrollmentStatus === 'Enrolled' || enrollmentStatus === 'Active'
          ? 'Active'
          : (enrollmentStatus as Student['status']);

      const payload: Student = {
        ...form,
        id,
        studentId: generatedStudentId,
        faculty: form.faculty || 'General (School Level)',
        academicYear: form.academicYear || form.session || '2082 BS',
        session: form.academicYear || form.session || '2082 BS',
        dobBs: adToBs(form.dobAd || '') || form.dobBs || '',
        parents: cleanParents,
        guardianName: fallbackGuardianName,
        guardianPhone: fallbackGuardianPhone,
        parentEmail: primaryParent?.email?.trim() || form.parentEmail?.trim() || '',
        enrollmentStatus,
        status: mappedStatus,
      };

      await saveDocument('students', id, payload);
      const existingCreds = credsMap[id] || null;
      const syncedCreds = await provisionOrSyncStudentCodes(payload, existingCreds);
      await logActivity(
        'Students',
        form.id ? 'UPDATE' : 'CREATE',
        `${form.id ? 'Updated' : 'Created'} student ${payload.fullName} (${payload.faculty} · ${payload.grade}) with portal codes.`,
      );

      setCredsMap((prev) => ({ ...prev, [id]: syncedCreds }));
      setForm(emptyStudentForm());
      setShowForm(false);
      notify(
        form.id
          ? 'Student profile and portal access updated.'
          : `Student registered. Codes generated: ${syncedCreds.studentCode} / ${syncedCreds.parentCode}`,
        'success',
      );
      await load();
    } catch {
      notify('Failed to save student record. Verify admin authorization.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (s: Student) => {
    const initialParents: ParentGuardianRecord[] =
      s.parents && s.parents.length > 0
        ? s.parents
        : [
            {
              id: generateId('par'),
              fatherName: '',
              motherName: '',
              guardianName: s.guardianName || '',
              contactNumber: s.guardianPhone || '',
              email: s.parentEmail || '',
              permanentAddress: s.address || '',
              relationship: 'Guardian',
            },
          ];
    setForm({
      ...emptyStudentForm(),
      ...s,
      faculty: s.faculty || 'General (School Level)',
      academicYear: s.academicYear || s.session || '2082 BS',
      enrollmentStatus: s.enrollmentStatus || s.status || 'Active',
      parents: initialParents,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegenerate = async (s: Student, role: 'student' | 'parent') => {
    const existing = credsMap[s.id];
    if (!existing) {
      const synced = await provisionOrSyncStudentCodes(s, null);
      setCredsMap((prev) => ({ ...prev, [s.id]: synced }));
      notify(`Generated new ${role} login code.`, 'success');
      return;
    }
    if (!confirm(`Regenerate ${role} login code for ${s.fullName}? The old code will stop working immediately.`)) {
      return;
    }
    try {
      const updated = await regenerateSingleCode(s, existing, role);
      setCredsMap((prev) => ({ ...prev, [s.id]: updated }));
      await logActivity('Students', 'REGENERATE_CODE', `Regenerated ${role} code for ${s.fullName} (${s.studentId}).`);
      notify(`New ${role} code generated and old code revoked.`, 'success');
    } catch {
      notify('Failed to regenerate code.', 'error');
    }
  };

  const handleToggleCode = async (s: Student, role: 'student' | 'parent') => {
    const existing = credsMap[s.id];
    if (!existing) return;
    const currentlyActive = role === 'student' ? existing.studentCodeActive : existing.parentCodeActive;
    try {
      const updated = await togglePortalCodeActive(s, existing, role, !currentlyActive);
      setCredsMap((prev) => ({ ...prev, [s.id]: updated }));
      await logActivity(
        'Students',
        currentlyActive ? 'DEACTIVATE_CODE' : 'ACTIVATE_CODE',
        `${currentlyActive ? 'Deactivated' : 'Activated'} ${role} code for ${s.fullName}.`,
      );
      notify(`${role === 'student' ? 'Student' : 'Parent'} code ${!currentlyActive ? 'activated' : 'deactivated'}.`, 'success');
    } catch {
      notify('Could not update code status.', 'error');
    }
  };

  const handleDelete = async (s: Student) => {
    if (!confirm(`Permanently delete ${s.fullName} and revoke both login codes?`)) return;
    try {
      await deleteStudentAndCodes(s.id, credsMap[s.id] || null);
      await logActivity('Students', 'DELETE', `Deleted student ${s.fullName} (${s.studentId}) and revoked portal codes.`);
      notify('Student record and login codes removed.', 'success');
      await load();
    } catch {
      notify('Failed to delete student record.', 'error');
    }
  };

  const handleEnsureCodes = async (s: Student) => {
    try {
      const synced = await provisionOrSyncStudentCodes(s, credsMap[s.id] || null);
      setCredsMap((prev) => ({ ...prev, [s.id]: synced }));
      notify('Unique Student & Parent login codes generated.', 'success');
    } catch {
      notify('Failed to generate login codes.', 'error');
    }
  };

  const handleExcelImport = async (file: File) => {
    const rows = await parseExcelOrCsv(file);
    let count = 0;
    for (const r of rows) {
      const fullName = String(r.fullName || r.Name || '').trim();
      if (!fullName) continue;
      const id = generateId('stu');
      const faculty = String(r.faculty || r.Faculty || 'General (School Level)');
      const studentObj: Student = {
        id,
        studentId: String(r.studentId || r.ID || `TSS-${Date.now().toString().slice(-5)}${count}`),
        admissionNo: String(r.admissionNo || ''),
        symbolNo: String(r.symbolNo || ''),
        fullName,
        gender: (String(r.gender || 'Male') as Student['gender']),
        faculty,
        grade: String(r.grade || 'Grade 10'),
        section: String(r.section || 'A'),
        rollNo: String(r.rollNo || ''),
        session: String(r.academicYear || r.session || '2082 BS'),
        academicYear: String(r.academicYear || r.session || '2082 BS'),
        guardianName: String(r.guardianName || 'Guardian'),
        guardianPhone: String(r.guardianPhone || ''),
        parents: [
          {
            id: generateId('par'),
            fatherName: String(r.fatherName || ''),
            motherName: String(r.motherName || ''),
            guardianName: String(r.guardianName || ''),
            contactNumber: String(r.guardianPhone || ''),
            email: String(r.parentEmail || ''),
            permanentAddress: String(r.address || ''),
            relationship: 'Parent/Guardian',
          },
        ],
        enrollmentStatus: 'Active',
        status: 'Active',
      };
      await saveDocument('students', id, studentObj);
      await provisionOrSyncStudentCodes(studentObj, null);
      count++;
    }
    notify(`Imported ${count} students and generated portal codes.`, 'success');
    load();
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const creds = credsMap[s.id];
      const matchesFaculty = facultyFilter === 'All' || (s.faculty || 'General (School Level)') === facultyFilter;
      const matchesClass = classFilter === 'All' || s.grade === classFilter;
      if (!matchesFaculty || !matchesClass) return false;
      if (!q) return true;
      const haystack = [
        s.fullName,
        s.nameNe,
        s.studentId,
        s.admissionNo,
        s.symbolNo,
        s.grade,
        s.faculty,
        s.guardianName,
        creds?.studentCode,
        creds?.parentCode,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [students, credsMap, search, facultyFilter, classFilter]);

  const activeStudentCodes = Object.values(credsMap).filter((c) => c.studentCodeActive).length;
  const activeParentCodes = Object.values(credsMap).filter((c) => c.parentCodeActive).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">Student &amp; Parent Management</h1>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {students.length} students · {activeStudentCodes} active student codes · {activeParentCodes} active parent codes
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setForm(emptyStudentForm());
              setShowForm((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#14532D] text-white rounded-lg text-xs font-semibold hover:bg-[#166534] btn-lift cursor-pointer"
          >
            {showForm ? <X className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
            {showForm ? 'Close Form' : 'Add Student'}
          </button>
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />Import Excel/CSV
            <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={(e) => e.target.files?.[0] && handleExcelImport(e.target.files[0])} />
          </label>
          <button
            type="button"
            onClick={() =>
              exportRowsToExcel(
                students.map((s) => ({
                  studentId: s.studentId,
                  admissionNo: s.admissionNo,
                  fullName: s.fullName,
                  faculty: s.faculty || 'General (School Level)',
                  grade: s.grade,
                  section: s.section || '',
                  rollNo: s.rollNo || '',
                  academicYear: s.academicYear || s.session,
                  status: s.enrollmentStatus || s.status,
                  guardianName: s.guardianName,
                  guardianPhone: s.guardianPhone,
                })),
                'triveni_students.xlsx',
                'Students',
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />Export Excel
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={save} className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 no-print animate-fade-up">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="font-semibold text-slate-900">
              {form.id ? `Edit Student: ${form.fullName}` : 'Register New Student & Generate Login Codes'}
            </h2>
            <span className="text-xs text-slate-500">Unique Student &amp; Parent login codes are created automatically.</span>
          </div>

          {/* Student Identity & Academic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="space-y-1 text-xs font-medium text-slate-700">
              <span>Full Name *</span>
              <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Student full name" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal" />
            </label>
            <label className="space-y-1 text-xs font-medium text-slate-700">
              <span>Nepali Name</span>
              <input value={form.nameNe || ''} onChange={(e) => setForm({ ...form, nameNe: e.target.value })} placeholder="देवनागरी नाम" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal font-nepali" />
            </label>
            <label className="space-y-1 text-xs font-medium text-slate-700">
              <span>Student ID (auto if blank)</span>
              <input value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} placeholder="TSS-2026-XXXX" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal font-mono" />
            </label>
            <label className="space-y-1 text-xs font-medium text-slate-700">
              <span>Admission Number</span>
              <input value={form.admissionNo} onChange={(e) => setForm({ ...form, admissionNo: e.target.value })} placeholder="ADM-..." className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal font-mono" />
            </label>

            <label className="space-y-1 text-xs font-medium text-slate-700">
              <span>Faculty *</span>
              <select value={form.faculty || 'General (School Level)'} onChange={(e) => handleFacultyChange(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal bg-white">
                {FACULTY_OPTIONS.map((f) => (
                  <option key={f.id} value={f.name}>{f.name}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium text-slate-700">
              <span>Class *</span>
              <select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal bg-white">
                {selectedFacultyObj.allowedClasses.map((cls) => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium text-slate-700">
              <span>Section</span>
              <input value={form.section || ''} onChange={(e) => setForm({ ...form, section: e.target.value })} placeholder="A" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal" />
            </label>
            <label className="space-y-1 text-xs font-medium text-slate-700">
              <span>Roll Number</span>
              <input value={form.rollNo || ''} onChange={(e) => setForm({ ...form, rollNo: e.target.value })} placeholder="1" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal tabular-nums" />
            </label>

            <label className="space-y-1 text-xs font-medium text-slate-700">
              <span>Date of Birth (AD)</span>
              <input type="date" value={form.dobAd || ''} onChange={(e) => setForm({ ...form, dobAd: e.target.value, dobBs: adToBs(e.target.value) })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal" />
            </label>
            <label className="space-y-1 text-xs font-medium text-slate-700">
              <span>Gender</span>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as Student['gender'] })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal bg-white">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium text-slate-700">
              <span>Academic Year</span>
              <input value={form.academicYear || form.session} onChange={(e) => setForm({ ...form, academicYear: e.target.value, session: e.target.value })} placeholder="2082 BS" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal" />
            </label>
            <label className="space-y-1 text-xs font-medium text-slate-700">
              <span>Enrollment Status</span>
              <select value={form.enrollmentStatus || form.status} onChange={(e) => setForm({ ...form, enrollmentStatus: e.target.value as Student['enrollmentStatus'] })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal bg-white">
                <option value="Active">Active</option>
                <option value="Enrolled">Enrolled</option>
                <option value="Transferred">Transferred</option>
                <option value="Graduated">Graduated</option>
                <option value="Archived">Archived</option>
              </select>
            </label>

            <label className="space-y-1 text-xs font-medium text-slate-700">
              <span>Contact Number</span>
              <input value={form.contactNumber || ''} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} placeholder="98XXXXXXXX" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal" />
            </label>
            <label className="space-y-1 text-xs font-medium text-slate-700">
              <span>Symbol Number</span>
              <input value={form.symbolNo || ''} onChange={(e) => setForm({ ...form, symbolNo: e.target.value })} placeholder="Optional" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal font-mono" />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs font-medium text-slate-700">
              <span>Address</span>
              <input value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Ward, Municipality, District" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal" />
            </label>

            <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100">
              {form.photoUrl && (
                <SafeImage src={form.photoUrl} alt="Student preview" className="w-14 h-14 rounded-lg object-cover border border-slate-200" />
              )}
              <label className="flex-1 min-w-[200px] space-y-1 text-xs font-medium text-slate-700">
                <span>Student Photo URL</span>
                <input value={form.photoUrl || ''} onChange={(e) => setForm({ ...form, photoUrl: e.target.value })} placeholder="https://... or upload image" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal" />
              </label>
              <label className="self-end inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 border border-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-200 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {uploadingPhoto ? 'Uploading...' : 'Upload Photo'}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])} />
              </label>
            </div>
          </div>

          {/* Parent / Guardian Information (Multiple Records Supported) */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Parent / Guardian Information</h3>
              <button type="button" onClick={addParentRow} className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Plus className="w-3.5 h-3.5" />Add Another Guardian
              </button>
            </div>
            {(form.parents || [emptyParentRecord()]).map((p, idx) => (
              <div key={p.id || idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 relative">
                {idx > 0 && (
                  <button type="button" onClick={() => removeParentRow(idx)} className="absolute top-2.5 right-2.5 text-red-600 hover:text-red-700 cursor-pointer" title="Remove guardian">
                    <X className="w-4 h-4" />
                  </button>
                )}
                <label className="space-y-1 text-xs font-medium text-slate-700">
                  <span>Father&apos;s Name</span>
                  <input value={p.fatherName || ''} onChange={(e) => updateParentRow(idx, { fatherName: e.target.value })} className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-normal" />
                </label>
                <label className="space-y-1 text-xs font-medium text-slate-700">
                  <span>Mother&apos;s Name</span>
                  <input value={p.motherName || ''} onChange={(e) => updateParentRow(idx, { motherName: e.target.value })} className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-normal" />
                </label>
                <label className="space-y-1 text-xs font-medium text-slate-700">
                  <span>Guardian&apos;s Name (if applicable)</span>
                  <input value={p.guardianName || ''} onChange={(e) => updateParentRow(idx, { guardianName: e.target.value })} className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-normal" />
                </label>
                <label className="space-y-1 text-xs font-medium text-slate-700">
                  <span>Relationship</span>
                  <input value={p.relationship || ''} onChange={(e) => updateParentRow(idx, { relationship: e.target.value })} placeholder="Father / Mother / Guardian" className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-normal" />
                </label>
                <label className="space-y-1 text-xs font-medium text-slate-700">
                  <span>Parent Contact Number</span>
                  <input value={p.contactNumber || ''} onChange={(e) => updateParentRow(idx, { contactNumber: e.target.value })} placeholder="98XXXXXXXX" className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-normal" />
                </label>
                <label className="space-y-1 text-xs font-medium text-slate-700">
                  <span>Parent Email (optional)</span>
                  <input type="email" value={p.email || ''} onChange={(e) => updateParentRow(idx, { email: e.target.value })} className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-normal" />
                </label>
                <label className="sm:col-span-2 space-y-1 text-xs font-medium text-slate-700">
                  <span>Permanent Address</span>
                  <input value={p.permanentAddress || ''} onChange={(e) => updateParentRow(idx, { permanentAddress: e.target.value })} className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-normal" />
                </label>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="px-5 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg hover:bg-[#166534] disabled:opacity-60 btn-lift cursor-pointer">
              {saving ? 'Saving...' : form.id ? 'Update Student Profile' : 'Register & Generate Codes'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 no-print">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, class, faculty, ID, student code, or parent code..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <select
          value={facultyFilter}
          onChange={(e) => setFacultyFilter(e.target.value)}
          className="md:col-span-3 px-3 py-2.5 bg-white border border-slate-300 rounded-lg text-sm"
        >
          <option value="All">All Faculties</option>
          {FACULTY_OPTIONS.map((f) => (
            <option key={f.id} value={f.name}>{f.name}</option>
          ))}
        </select>
        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="md:col-span-3 px-3 py-2.5 bg-white border border-slate-300 rounded-lg text-sm"
        >
          <option value="All">All Classes</option>
          {ALL_CLASSES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Students Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto no-print">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
            <tr>
              <th className="py-3 px-4">Student</th>
              <th className="py-3 px-4">Faculty / Class</th>
              <th className="py-3 px-4">Student Login Code</th>
              <th className="py-3 px-4">Parent Login Code</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={6} className="py-10 text-center text-slate-500">Loading student records...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="py-10 text-center text-slate-500">No students match your search or filter criteria.</td></tr>
            ) : (
              filtered.map((s) => {
                const creds = credsMap[s.id];
                return (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {s.photoUrl ? (
                          <SafeImage src={s.photoUrl} alt={s.fullName} className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-[#F0FDF4] text-[#14532D] font-semibold text-xs flex items-center justify-center shrink-0">
                            {s.fullName.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">{s.fullName}</p>
                          <p className="text-xs text-slate-500 font-mono tabular-nums">{s.studentId}{s.rollNo ? ` · Roll ${s.rollNo}` : ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-xs font-semibold text-slate-800">{s.faculty || 'General (School Level)'}</p>
                      <p className="text-xs text-slate-500">{s.grade}{s.section ? ` (${s.section})` : ''}</p>
                    </td>
                    <td className="py-3 px-4">
                      {creds ? (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className={`font-mono text-xs tabular-nums ${creds.studentCodeActive ? 'text-[#14532D] font-semibold' : 'text-slate-400 line-through'}`}>
                              {creds.studentCode}
                            </span>
                            <button type="button" onClick={() => copyCode(creds.studentCode, `s-${s.id}`, 'Student code')} className="text-slate-500 hover:text-[#14532D] cursor-pointer" title="Copy">
                              {copiedKey === `s-${s.id}` ? <Check className="w-3.5 h-3.5 text-[#14532D]" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                            <button type="button" onClick={() => handleRegenerate(s, 'student')} className="text-slate-500 hover:text-[#14532D] cursor-pointer" title="Regenerate">
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                            <button type="button" onClick={() => handleToggleCode(s, 'student')} className={`${creds.studentCodeActive ? 'text-[#14532D]' : 'text-red-500'} cursor-pointer`} title={creds.studentCodeActive ? 'Deactivate' : 'Activate'}>
                              <Power className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-[11px] text-slate-500">{creds.studentCodeActive ? 'Active' : 'Deactivated'}</p>
                        </div>
                      ) : (
                        <button type="button" onClick={() => handleEnsureCodes(s)} className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] hover:underline cursor-pointer">
                          <KeyRound className="w-3.5 h-3.5" />Generate
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {creds ? (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className={`font-mono text-xs tabular-nums ${creds.parentCodeActive ? 'text-slate-800 font-semibold' : 'text-slate-400 line-through'}`}>
                              {creds.parentCode}
                            </span>
                            <button type="button" onClick={() => copyCode(creds.parentCode, `p-${s.id}`, 'Parent code')} className="text-slate-500 hover:text-[#14532D] cursor-pointer" title="Copy">
                              {copiedKey === `p-${s.id}` ? <Check className="w-3.5 h-3.5 text-[#14532D]" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                            <button type="button" onClick={() => handleRegenerate(s, 'parent')} className="text-slate-500 hover:text-[#14532D] cursor-pointer" title="Regenerate">
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                            <button type="button" onClick={() => handleToggleCode(s, 'parent')} className={`${creds.parentCodeActive ? 'text-[#14532D]' : 'text-red-500'} cursor-pointer`} title={creds.parentCodeActive ? 'Deactivate' : 'Activate'}>
                              <Power className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-[11px] text-slate-500">{s.guardianName || 'Guardian'} · {creds.parentCodeActive ? 'Active' : 'Deactivated'}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Pending</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-[#14532D]">
                      {s.enrollmentStatus || s.status}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                      <button type="button" onClick={() => setPrintStudent(s)} className="text-xs font-semibold text-slate-700 hover:text-[#14532D] hover:underline cursor-pointer">
                        Print Card
                      </button>
                      <button type="button" onClick={() => handleEdit(s)} className="text-xs font-semibold text-[#14532D] hover:underline cursor-pointer">
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDelete(s)} className="text-xs font-semibold text-red-600 hover:underline cursor-pointer">
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Printable Student Information Card with Login Codes */}
      {printStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full space-y-4">
            <div className="border-2 border-[#14532D] rounded-xl p-6 space-y-4">
              <div className="text-center border-b border-slate-200 pb-3 space-y-0.5">
                <p className="font-nepali text-xs font-bold text-[#14532D]">{settings.nameNe}</p>
                <p className="font-display text-lg font-bold text-slate-900">{settings.nameEn}</p>
                <p className="text-[11px] text-slate-500">{settings.addressEn}</p>
                <p className="text-[11px] font-semibold tracking-wider text-[#CA8A04] uppercase pt-1">
                  Student Information &amp; Portal Access Card
                </p>
              </div>

              <div className="flex items-start gap-4">
                {printStudent.photoUrl ? (
                  <SafeImage src={printStudent.photoUrl} alt={printStudent.fullName} className="w-20 h-20 rounded-lg object-cover border border-slate-300 shrink-0" />
                ) : (
                  <div className="w-20 h-20 rounded-lg bg-[#F0FDF4] text-[#14532D] font-bold text-xl flex items-center justify-center border border-slate-200 shrink-0">
                    {printStudent.fullName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="text-xs space-y-1 text-slate-700">
                  <p className="font-bold text-sm text-slate-900">{printStudent.fullName}</p>
                  <p><strong>Student ID:</strong> <span className="font-mono">{printStudent.studentId}</span></p>
                  <p><strong>Faculty:</strong> {printStudent.faculty || 'General (School Level)'}</p>
                  <p><strong>Class:</strong> {printStudent.grade}{printStudent.section ? ` · Sec ${printStudent.section}` : ''}{printStudent.rollNo ? ` · Roll ${printStudent.rollNo}` : ''}</p>
                  {printStudent.admissionNo && <p><strong>Admission No:</strong> <span className="font-mono">{printStudent.admissionNo}</span></p>}
                  <p><strong>Guardian:</strong> {printStudent.guardianName} ({printStudent.guardianPhone})</p>
                </div>
              </div>

              {credsMap[printStudent.id] && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200">
                  <div className="bg-[#F0FDF4] border border-[#14532D]/20 rounded-lg p-3 text-center">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#14532D]">Student Portal Code</p>
                    <p className="font-mono text-sm font-bold text-slate-900 mt-1 tabular-nums">{credsMap[printStudent.id].studentCode}</p>
                  </div>
                  <div className="bg-[#FEFCE8] border border-[#CA8A04]/30 rounded-lg p-3 text-center">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#854D0E]">Parent Portal Code</p>
                    <p className="font-mono text-sm font-bold text-slate-900 mt-1 tabular-nums">{credsMap[printStudent.id].parentCode}</p>
                  </div>
                </div>
              )}

              <p className="text-[10px] text-slate-500 text-center">
                Keep these login codes confidential. Lost codes can be regenerated by the school administration.
              </p>
            </div>
            <div className="flex justify-end gap-2 no-print">
              <button type="button" onClick={() => setPrintStudent(null)} className="px-3.5 py-2 border border-slate-300 rounded-lg text-xs font-semibold cursor-pointer">
                Close
              </button>
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#14532D] text-white rounded-lg text-xs font-semibold cursor-pointer">
                <Printer className="w-3.5 h-3.5" />Print Card
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function TeacherManagerModule() {
  const { notify } = useApp();
  const [list, setList] = useState<Teacher[]>([]);
  const [form, setForm] = useState<Teacher>({ id: '', fullName: '', designation: '', subject: '', qualification: '', department: '', email: '', phone: '', isPublic: true, status: 'Active' });

  const load = () => listCollection<Teacher>('teachers', [], 100).then(setList).catch(() => {});
  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = form.id || generateId('tchr');
    await saveDocument('teachers', id, { ...form, id });
    setForm({ id: '', fullName: '', designation: '', subject: '', qualification: '', department: '', email: '', phone: '', isPublic: true, status: 'Active' });
    notify('Teacher record saved.', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Teacher Management</h1>
      <form onSubmit={save} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input required placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input placeholder="Subject Specialization" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input placeholder="Qualification" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input placeholder="Public Email (optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs inline-flex items-center gap-1.5"><input type="checkbox" checked={form.isPublic} onChange={(e) => setForm({ ...form, isPublic: e.target.checked })} />Show Publicly</label>
          <button type="submit" className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">Save</button>
        </div>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {list.length === 0 ? <p className="p-6 text-sm text-slate-500">No teachers added yet.</p> : list.map((t) => (
          <div key={t.id} className="p-4 flex justify-between items-center text-sm">
            <div><p className="font-semibold">{t.fullName}</p><p className="text-xs text-slate-500">{t.designation} · {t.subject} · {t.isPublic ? 'Public' : 'Private'}</p></div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setForm(t)} className="text-xs text-[#14532D] font-semibold cursor-pointer">Edit</button>
              <button type="button" onClick={async () => { await removeDocument('teachers', t.id); load(); }} className="text-xs text-red-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StaffManagerModule() {
  const { notify } = useApp();
  const [list, setList] = useState<StaffMember[]>([]);
  const [form, setForm] = useState<StaffMember>({ id: '', fullName: '', designation: '', department: '', email: '', phone: '', isPublic: true, status: 'Active' });

  const load = () => listCollection<StaffMember>('staff', [], 100).then(setList).catch(() => {});
  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = form.id || generateId('stf');
    await saveDocument('staff', id, { ...form, id });
    setForm({ id: '', fullName: '', designation: '', department: '', email: '', phone: '', isPublic: true, status: 'Active' });
    notify('Staff record saved.', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Staff Management</h1>
      <form onSubmit={save} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input required placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input placeholder="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <button type="submit" className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">Save Staff</button>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {list.length === 0 ? <p className="p-6 text-sm text-slate-500">No staff added yet.</p> : list.map((s) => (
          <div key={s.id} className="p-4 flex justify-between items-center text-sm">
            <div><p className="font-semibold">{s.fullName}</p><p className="text-xs text-slate-500">{s.designation} · {s.department}</p></div>
            <button type="button" onClick={async () => { await removeDocument('staff', s.id); load(); }} className="text-xs text-red-600 cursor-pointer">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AttendanceManagerModule() {
  const { user, notify } = useApp();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [form, setForm] = useState<AttendanceRecord>({
    id: '', targetType: 'student', targetId: '', targetName: '', grade: 'Grade 10',
    section: 'A', dateAd: todayAd(), dateBs: adToBs(todayAd()), status: 'Present', remarks: '',
  });

  const load = () => listCollection<AttendanceRecord>('attendance', [], 100).then((r) => setRecords([...r].sort((a, b) => (b.dateAd || '').localeCompare(a.dateAd || '')))).catch(() => {});
  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = generateId('att');
    await saveDocument('attendance', id, { ...form, id, dateBs: adToBs(form.dateAd) || form.dateBs, recordedBy: user?.email || '' });
    notify('Attendance recorded.', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Attendance Management (BS / AD)</h1>
      <form onSubmit={save} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-6 gap-3">
        <select value={form.targetType} onChange={(e) => setForm({ ...form, targetType: e.target.value as 'student' | 'teacher' })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
        </select>
        <input required placeholder="Name" value={form.targetName} onChange={(e) => setForm({ ...form, targetName: e.target.value, targetId: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input placeholder="Grade" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input type="date" value={form.dateAd} onChange={(e) => setForm({ ...form, dateAd: e.target.value, dateBs: adToBs(e.target.value) })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as AttendanceRecord['status'] })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
          <option value="Late">Late</option>
          <option value="Leave">Leave</option>
        </select>
        <button type="submit" className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">Mark</button>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {records.length === 0 ? <p className="p-6 text-sm text-slate-500">No attendance marked yet.</p> : records.map((r) => (
          <div key={r.id} className="p-4 flex justify-between items-center text-sm">
            <div><span className="font-semibold">{r.targetName}</span> <span className="text-xs text-slate-500">({r.targetType} · {r.grade}) · {r.dateBs} BS</span></div>
            <span className={`text-xs font-semibold ${r.status === 'Present' ? 'text-[#14532D]' : r.status === 'Absent' ? 'text-red-600' : 'text-amber-700'}`}>{r.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
