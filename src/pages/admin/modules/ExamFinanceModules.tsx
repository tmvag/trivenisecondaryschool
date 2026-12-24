import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { useApp } from '../../../contexts/AppContext';
import { adToBs, calculateNebGrade, formatNpr, todayAd } from '../../../lib/bsCalendar';
import {
  exportRowsToExcel,
  generateId,
  listCollection,
  logActivity,
  patchDocument,
  removeDocument,
  saveDocument,
} from '../../../lib/db';
import {
  AdmissionApplication,
  Examination,
  FeeCategory,
  FeeRecord,
  PaymentRecord,
  PublishedResult,
  Scholarship,
  SubjectMark,
} from '../../../lib/types';

export function ExaminationManagerModule() {
  const { notify } = useApp();
  const [exams, setExams] = useState<Examination[]>([]);
  const [form, setForm] = useState<Examination>({
    id: '', name: '', type: 'First Terminal', session: '2082 BS', grade: 'Grade 10',
    startDateAd: todayAd(), startDateBs: adToBs(todayAd()), published: false,
  });

  const load = () => listCollection<Examination>('examinations', [], 50).then(setExams).catch(() => {});
  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = form.id || generateId('exam');
    await saveDocument('examinations', id, { ...form, id, startDateBs: adToBs(form.startDateAd) || form.startDateBs });
    setForm({ id: '', name: '', type: 'First Terminal', session: '2082 BS', grade: 'Grade 10', startDateAd: todayAd(), startDateBs: adToBs(todayAd()), published: false });
    notify('Examination saved.', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Examination Management</h1>
      <form onSubmit={save} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3">
        <input required placeholder="Exam Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Examination['type'] })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
          {['First Terminal', 'Second Terminal', 'Third Terminal', 'Final', 'SEE', 'Grade 11', 'Grade 12', 'Other'].map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <input placeholder="Session" value={form.session} onChange={(e) => setForm({ ...form, session: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input placeholder="Grade" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <button type="submit" className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">Save Exam</button>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {exams.length === 0 ? <p className="p-6 text-sm text-slate-500">No examinations configured yet.</p> : exams.map((ex) => (
          <div key={ex.id} className="p-4 flex justify-between items-center text-sm">
            <div><p className="font-semibold">{ex.name}</p><p className="text-xs text-slate-500">{ex.type} · {ex.grade} · {ex.session} · {ex.published ? 'Published' : 'Draft'}</p></div>
            <div className="flex gap-2">
              <button type="button" onClick={async () => { await patchDocument('examinations', ex.id, { published: !ex.published }); load(); }} className="px-3 py-1.5 border border-slate-200 rounded text-xs cursor-pointer">{ex.published ? 'Unpublish' : 'Publish'}</button>
              <button type="button" onClick={async () => { await removeDocument('examinations', ex.id); load(); }} className="text-red-600 text-xs cursor-pointer">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ResultsManagerModule() {
  const { notify } = useApp();
  const [results, setResults] = useState<PublishedResult[]>([]);
  const [form, setForm] = useState({
    examName: 'First Terminal Examination 2082',
    session: '2082 BS',
    grade: 'Grade 10',
    symbolNo: '',
    studentName: '',
    subjectName: 'Compulsory English',
    fullMarks: 100,
    passMarks: 35,
    obtainedMarks: 0,
    published: true,
  });
  const [subjectLines, setSubjectLines] = useState<SubjectMark[]>([]);

  const load = () => listCollection<PublishedResult>('results', [], 100).then(setResults).catch(() => {});
  useEffect(() => { load(); }, []);

  const addSubjectLine = () => {
    const pct = form.fullMarks > 0 ? (form.obtainedMarks / form.fullMarks) * 100 : 0;
    const g = calculateNebGrade(pct);
    setSubjectLines((prev) => [
      ...prev,
      {
        subjectName: form.subjectName,
        fullMarks: Number(form.fullMarks),
        passMarks: Number(form.passMarks),
        obtainedMarks: Number(form.obtainedMarks),
        gradeLetter: g.grade,
        gradePoint: g.gpa,
        remarks: g.remarks,
      },
    ]);
  };

  const publishResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.symbolNo.trim() || !form.studentName.trim() || subjectLines.length === 0) {
      notify('Enter symbol number, student name, and add at least one subject mark.', 'error');
      return;
    }
    const totalObtained = subjectLines.reduce((a, b) => a + b.obtainedMarks, 0);
    const totalFull = subjectLines.reduce((a, b) => a + b.fullMarks, 0);
    const percentage = totalFull > 0 ? (totalObtained / totalFull) * 100 : 0;
    const final = calculateNebGrade(percentage);
    const id = generateId('res');
    const payload: PublishedResult = {
      id,
      examId: 'manual',
      examName: form.examName,
      session: form.session,
      grade: form.grade,
      symbolNo: form.symbolNo.trim(),
      studentName: form.studentName.trim(),
      subjects: subjectLines,
      totalObtained,
      totalFull,
      percentage,
      gpa: final.gpa,
      overallGrade: final.grade,
      remarks: final.remarks,
      published: form.published,
      publishedAt: new Date().toISOString(),
    };
    await saveDocument('results', id, payload);
    await logActivity('Results', 'PUBLISH', `Published result for symbol ${payload.symbolNo} (${payload.examName})`);
    setSubjectLines([]);
    setForm({ ...form, symbolNo: '', studentName: '', obtainedMarks: 0 });
    notify('Result calculated (NEB GPA) and saved.', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Marks & Result Publication (NEB GPA)</h1>
      <form onSubmit={publishResult} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <input required placeholder="Examination Name" value={form.examName} onChange={(e) => setForm({ ...form, examName: e.target.value })} className="sm:col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input required placeholder="Session" value={form.session} onChange={(e) => setForm({ ...form, session: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input required placeholder="Symbol No" value={form.symbolNo} onChange={(e) => setForm({ ...form, symbolNo: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono" />
          <input required placeholder="Student Name" value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end pt-2 border-t border-slate-100">
          <input placeholder="Subject Name" value={form.subjectName} onChange={(e) => setForm({ ...form, subjectName: e.target.value })} className="sm:col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input type="number" placeholder="Full" value={form.fullMarks} onChange={(e) => setForm({ ...form, fullMarks: Number(e.target.value) })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input type="number" placeholder="Obtained" value={form.obtainedMarks} onChange={(e) => setForm({ ...form, obtainedMarks: Number(e.target.value) })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <button type="button" onClick={addSubjectLine} className="px-4 py-2 border border-[#14532D] text-[#14532D] text-xs font-semibold rounded-lg cursor-pointer">+ Add Subject</button>
        </div>

        {subjectLines.length > 0 && (
          <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-1">
            {subjectLines.map((s, idx) => (
              <div key={idx} className="flex justify-between font-mono">
                <span>{s.subjectName}</span>
                <span>{s.obtainedMarks}/{s.fullMarks} · {s.gradeLetter} ({s.gradePoint.toFixed(2)})</span>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-between items-center">
          <label className="inline-flex items-center gap-2 text-xs"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />Publish to Public Result Portal</label>
          <button type="submit" className="px-5 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">Save & Publish Result</button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {results.length === 0 ? <p className="p-6 text-sm text-slate-500">No results entered yet.</p> : results.map((r) => (
          <div key={r.id} className="p-4 flex justify-between items-center text-sm">
            <div><p className="font-semibold">{r.studentName} <span className="font-mono text-xs text-slate-500">({r.symbolNo})</span></p><p className="text-xs text-slate-500">{r.examName} · GPA {r.gpa.toFixed(2)} ({r.overallGrade}) · {r.published ? 'Published' : 'Unpublished'}</p></div>
            <button type="button" onClick={async () => { await removeDocument('results', r.id); load(); }} className="text-red-600 text-xs cursor-pointer">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdmissionsReviewModule() {
  const { notify } = useApp();
  const [apps, setApps] = useState<AdmissionApplication[]>([]);
  const load = () => listCollection<AdmissionApplication>('admissions', [], 100).then((r) => setApps([...r].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')))).catch(() => {});
  useEffect(() => { load(); }, []);

  const updateStatus = async (app: AdmissionApplication, status: AdmissionApplication['status']) => {
    await patchDocument('admissions', app.id, { status });
    await patchDocument('admissionStatus', app.applicationNo, { status });
    await logActivity('Admissions', 'UPDATE_STATUS', `${app.applicationNo} -> ${status}`);
    notify(`Application ${app.applicationNo} updated to ${status}.`, 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-slate-900">Admission Applications</h1>
        <button type="button" onClick={() => exportRowsToExcel(apps as unknown as Record<string, unknown>[], 'triveni_admissions.xlsx', 'Admissions')} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold cursor-pointer"><Download className="w-3.5 h-3.5" />Export Excel</button>
      </div>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {apps.length === 0 ? <p className="p-6 text-sm text-slate-500">No online admission applications submitted yet.</p> : apps.map((a) => (
          <div key={a.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="text-sm space-y-0.5">
              <p className="font-semibold">{a.applicantName} <span className="font-mono text-xs text-[#14532D]">{a.applicationNo}</span></p>
              <p className="text-xs text-slate-600">{a.applyingGrade} {a.stream ? `(${a.stream})` : ''} · Guardian: {a.guardianName} ({a.guardianPhone})</p>
              {a.documentUrl && <a href={a.documentUrl} target="_blank" rel="noreferrer" className="text-xs text-[#14532D] hover:underline">View Uploaded Document →</a>}
            </div>
            <select value={a.status} onChange={(e) => updateStatus(a, e.target.value as AdmissionApplication['status'])} className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold">
              {['Submitted', 'Under Review', 'Pending Documents', 'Approved', 'Rejected'].map((st) => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FeeManagerModule() {
  const { user, notify } = useApp();
  const [cats, setCats] = useState<FeeCategory[]>([]);
  const [records, setRecords] = useState<FeeRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [catForm, setCatForm] = useState<FeeCategory>({ id: '', name: '', grade: 'All Grades', amountNpr: 0, frequency: 'Monthly' });
  const [feeForm, setFeeForm] = useState({ studentId: '', studentName: '', grade: 'Grade 10', categoryName: 'Monthly Fee', amountDueNpr: 0, dueDateAd: todayAd(), parentEmail: '' });

  const load = () => {
    listCollection<FeeCategory>('feeCategories', [], 50).then(setCats).catch(() => {});
    listCollection<FeeRecord>('feeRecords', [], 100).then(setRecords).catch(() => {});
    listCollection<PaymentRecord>('payments', [], 100).then(setPayments).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const recordManualPayment = async (rec: FeeRecord) => {
    const due = rec.amountDueNpr - rec.amountPaidNpr;
    if (due <= 0) return;
    const payId = generateId('pay');
    await saveDocument('payments', payId, {
      id: payId,
      receiptNo: `RCP-${Date.now().toString().slice(-6)}`,
      feeRecordId: rec.id,
      studentId: rec.studentId,
      studentName: rec.studentName,
      amountNpr: due,
      method: 'Cash',
      paymentDateAd: todayAd(),
      paymentDateBs: adToBs(todayAd()),
      recordedBy: user?.email || 'accountant',
    });
    await patchDocument('feeRecords', rec.id, { amountPaidNpr: rec.amountDueNpr, status: 'Paid' });
    notify(`Manual cash payment recorded (${formatNpr(due)}).`, 'success');
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-slate-900">Fees & Finance Management (NPR)</h1>
        <p className="text-xs text-slate-500 mt-1">Supports manual payments with printable receipts. eSewa and Khalti gateway verification is not yet connected.</p>
      </div>

      <form onSubmit={async (e) => { e.preventDefault(); const id = generateId('feecat'); await saveDocument('feeCategories', id, { ...catForm, id }); setCatForm({ id: '', name: '', grade: 'All Grades', amountNpr: 0, frequency: 'Monthly' }); notify('Fee category saved.', 'success'); load(); }} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input required placeholder="Category Name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input placeholder="Grade" value={catForm.grade} onChange={(e) => setCatForm({ ...catForm, grade: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input type="number" required placeholder="Amount (NPR)" value={catForm.amountNpr} onChange={(e) => setCatForm({ ...catForm, amountNpr: Number(e.target.value) })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <button type="submit" className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">Add Fee Category</button>
      </form>

      <form onSubmit={async (e) => { e.preventDefault(); const id = generateId('feerec'); await saveDocument('feeRecords', id, { ...feeForm, id, amountPaidNpr: 0, status: 'Unpaid', session: '2082 BS' }); notify('Student fee ledger created.', 'success'); load(); }} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3">
        <input required placeholder="Student ID" value={feeForm.studentId} onChange={(e) => setFeeForm({ ...feeForm, studentId: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input required placeholder="Student Name" value={feeForm.studentName} onChange={(e) => setFeeForm({ ...feeForm, studentName: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input required placeholder="Fee Category" value={feeForm.categoryName} onChange={(e) => setFeeForm({ ...feeForm, categoryName: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input type="number" required placeholder="Amount Due NPR" value={feeForm.amountDueNpr} onChange={(e) => setFeeForm({ ...feeForm, amountDueNpr: Number(e.target.value) })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <button type="submit" className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">Create Due</button>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {records.length === 0 ? <p className="p-6 text-sm text-slate-500">No student fee records yet.</p> : records.map((r) => (
          <div key={r.id} className="p-4 flex justify-between items-center text-sm">
            <div><p className="font-semibold">{r.studentName} · {r.categoryName}</p><p className="text-xs text-slate-500 font-mono tabular-nums">Due: {formatNpr(r.amountDueNpr)} · Paid: {formatNpr(r.amountPaidNpr)} · {r.status}</p></div>
            {r.status !== 'Paid' && <button type="button" onClick={() => recordManualPayment(r)} className="px-3 py-1.5 bg-[#14532D] text-white text-xs font-semibold rounded cursor-pointer">Record Cash Payment</button>}
          </div>
        ))}
      </div>

      {payments.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <h2 className="text-sm font-semibold">Recent Payment Receipts</h2>
          {payments.map((p) => (
            <div key={p.id} className="text-xs flex justify-between border-t border-slate-100 pt-2 font-mono tabular-nums">
              <span>{p.receiptNo} · {p.studentName} ({p.method})</span>
              <span>{formatNpr(p.amountNpr)} · {p.paymentDateBs} BS</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ScholarshipManagerModule() {
  const { notify } = useApp();
  const [items, setItems] = useState<Scholarship[]>([]);
  const [form, setForm] = useState<Scholarship>({ id: '', title: '', category: 'Merit-based', eligibility: '', description: '', isPublic: true });

  const load = () => listCollection<Scholarship>('scholarships', [], 50).then(setItems).catch(() => {});
  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Scholarship Management</h1>
      <form onSubmit={async (e) => { e.preventDefault(); const id = generateId('sch'); await saveDocument('scholarships', id, { ...form, id }); setForm({ id: '', title: '', category: 'Merit-based', eligibility: '', description: '', isPublic: true }); notify('Scholarship saved.', 'success'); load(); }} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input required placeholder="Scholarship Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Scholarship['category'] })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
          <option value="Merit-based">Merit-based</option>
          <option value="Need-based">Need-based</option>
          <option value="Community">Community</option>
          <option value="Government">Government</option>
        </select>
        <input required placeholder="Eligibility criteria" value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <button type="submit" className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">Save</button>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {items.length === 0 ? <p className="p-6 text-sm text-slate-500">No scholarships published yet.</p> : items.map((s) => (
          <div key={s.id} className="p-4 flex justify-between items-center text-sm">
            <div><p className="font-semibold">{s.title}</p><p className="text-xs text-slate-500">{s.category} · {s.eligibility}</p></div>
            <button type="button" onClick={async () => { await removeDocument('scholarships', s.id); load(); }} className="text-red-600 text-xs cursor-pointer">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
