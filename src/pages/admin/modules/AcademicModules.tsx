import React, { useEffect, useState } from 'react';
import { Download, Printer, Trash2, Upload } from 'lucide-react';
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
} from '../../../lib/db';
import {
  AcademicProgram,
  AcademicSession,
  AttendanceRecord,
  ClassRoom,
  StaffMember,
  Student,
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

export function StudentManagerModule() {
  const { settings, notify } = useApp();
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState('');
  const [printStudent, setPrintStudent] = useState<Student | null>(null);
  const [form, setForm] = useState<Student>({
    id: '', admissionNo: '', studentId: '', symbolNo: '', fullName: '', nameNe: '', gender: 'Male',
    dobAd: '', dobBs: '', grade: 'Grade 10', section: 'A', rollNo: '', session: '2082 BS',
    guardianName: '', guardianPhone: '', parentEmail: '', status: 'Active',
  });

  const load = () => listCollection<Student>('students', [], 150).then(setStudents).catch(() => {});
  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = form.id || generateId('stu');
    const payload = { ...form, id, dobBs: adToBs(form.dobAd || '') || form.dobBs };
    await saveDocument('students', id, payload);
    await logActivity('Students', 'SAVE', `Saved student: ${payload.fullName} (${payload.studentId})`);
    setForm({ id: '', admissionNo: '', studentId: '', symbolNo: '', fullName: '', nameNe: '', gender: 'Male', dobAd: '', dobBs: '', grade: 'Grade 10', section: 'A', rollNo: '', session: '2082 BS', guardianName: '', guardianPhone: '', parentEmail: '', status: 'Active' });
    notify('Student record saved securely.', 'success');
    load();
  };

  const handleExcelImport = async (file: File) => {
    const rows = await parseExcelOrCsv(file);
    let count = 0;
    for (const r of rows) {
      const fullName = String(r.fullName || r.Name || '').trim();
      if (!fullName) continue;
      const id = generateId('stu');
      await saveDocument('students', id, {
        id,
        studentId: String(r.studentId || r.ID || `STU-${Date.now().toString().slice(-5)}${count}`),
        admissionNo: String(r.admissionNo || ''),
        symbolNo: String(r.symbolNo || ''),
        fullName,
        gender: (String(r.gender || 'Male') as Student['gender']),
        grade: String(r.grade || 'Grade 10'),
        section: String(r.section || 'A'),
        session: String(r.session || '2082 BS'),
        guardianName: String(r.guardianName || 'Guardian'),
        guardianPhone: String(r.guardianPhone || ''),
        status: 'Active',
      });
      count++;
    }
    notify(`Imported ${count} students from Excel/CSV.`, 'success');
    load();
  };

  const filtered = students.filter((s) =>
    `${s.fullName} ${s.studentId} ${s.grade} ${s.symbolNo || ''}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <h1 className="font-display text-2xl font-semibold text-slate-900">Student Management System</h1>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold cursor-pointer">
            <Upload className="w-3.5 h-3.5" />Import Excel/CSV
            <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={(e) => e.target.files?.[0] && handleExcelImport(e.target.files[0])} />
          </label>
          <button
            type="button"
            onClick={() => exportRowsToExcel(students as unknown as Record<string, unknown>[], 'triveni_students.xlsx', 'Students')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />Export Excel
          </button>
        </div>
      </div>

      <form onSubmit={save} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 no-print">
        <input required placeholder="Student ID" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono" />
        <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input placeholder="Grade (e.g. Grade 10)" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input placeholder="Symbol No (optional)" value={form.symbolNo} onChange={(e) => setForm({ ...form, symbolNo: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono" />
        <input required placeholder="Guardian Name" value={form.guardianName} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input required placeholder="Guardian Phone" value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input type="email" placeholder="Parent Portal Email (links child)" value={form.parentEmail} onChange={(e) => setForm({ ...form, parentEmail: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <button type="submit" className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">{form.id ? 'Update Student' : 'Register Student'}</button>
      </form>

      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students by name, ID, grade, or symbol number..." className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm no-print" />

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto no-print">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
            <tr>
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Grade</th>
              <th className="py-3 px-4">Guardian</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? <tr><td colSpan={6} className="py-8 text-center text-slate-500">No students registered yet.</td></tr> : filtered.map((s) => (
              <tr key={s.id}>
                <td className="py-3 px-4 font-mono text-xs tabular-nums">{s.studentId}</td>
                <td className="py-3 px-4 font-medium">{s.fullName}</td>
                <td className="py-3 px-4">{s.grade} {s.section}</td>
                <td className="py-3 px-4 text-xs text-slate-600">{s.guardianName} · {s.guardianPhone}</td>
                <td className="py-3 px-4 text-xs font-semibold text-[#14532D]">{s.status}</td>
                <td className="py-3 px-4 text-right space-x-2">
                  <button type="button" onClick={() => setPrintStudent(s)} className="text-xs font-medium text-slate-700 hover:underline cursor-pointer">ID Card</button>
                  <button type="button" onClick={() => setForm(s)} className="text-xs font-medium text-[#14532D] hover:underline cursor-pointer">Edit</button>
                  <button type="button" onClick={async () => { if (confirm('Archive/delete student?')) { await removeDocument('students', s.id); load(); } }} className="text-xs text-red-600 cursor-pointer">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {printStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full space-y-4">
            <div className="border-2 border-[#14532D] rounded-lg p-5 text-center space-y-2">
              <p className="font-nepali text-xs font-bold text-[#14532D]">{settings.nameNe}</p>
              <p className="font-display text-base font-bold">{settings.nameEn}</p>
              <p className="text-[11px] text-slate-500">STUDENT IDENTITY CARD</p>
              <div className="pt-3 border-t border-slate-200 text-left text-xs space-y-1">
                <p><strong>Name:</strong> {printStudent.fullName}</p>
                <p><strong>ID:</strong> {printStudent.studentId}</p>
                <p><strong>Grade:</strong> {printStudent.grade} {printStudent.section}</p>
                <p><strong>Guardian:</strong> {printStudent.guardianName}</p>
                <p><strong>Phone:</strong> {printStudent.guardianPhone}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 no-print">
              <button type="button" onClick={() => setPrintStudent(null)} className="px-3 py-1.5 border border-slate-300 rounded text-xs cursor-pointer">Close</button>
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#14532D] text-white rounded text-xs cursor-pointer"><Printer className="w-3.5 h-3.5" />Print</button>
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
