import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CheckCircle2, Database, Download, HardDriveDownload, Shield } from 'lucide-react';
import { useApp } from '../../../contexts/AppContext';
import { firebaseConfig } from '../../../lib/firebase';
import {
  countCollection,
  downloadJsonBackup,
  exportRowsToExcel,
  initializeOfficialSchoolDefaults,
  listCollection,
  logActivity,
  orderBy,
  patchDocument,
} from '../../../lib/db';
import { SYSTEM_ROLES } from '../../../lib/defaults';
import { ActivityLog, Student, UserProfile, UserRole } from '../../../lib/types';

export function ReportsAnalyticsModule() {
  const [students, setStudents] = useState<Student[]>([]);
  const [summary, setSummary] = useState<{ label: string; count: number }[]>([]);

  useEffect(() => {
    Promise.all([
      listCollection<Student>('students', [], 200).catch(() => []),
      countCollection('teachers'),
      countCollection('staff'),
      countCollection('notices'),
      countCollection('admissions'),
      countCollection('results'),
    ]).then(([stus, tch, stf, nts, adm, res]) => {
      setStudents(stus);
      setSummary([
        { label: 'Students', count: stus.length },
        { label: 'Teachers', count: tch },
        { label: 'Staff', count: stf },
        { label: 'Notices', count: nts },
        { label: 'Admissions', count: adm },
        { label: 'Results', count: res },
      ]);
    });
  }, []);

  const genderCounts = {
    Male: students.filter((s) => s.gender === 'Male').length,
    Female: students.filter((s) => s.gender === 'Female').length,
    Other: students.filter((s) => s.gender === 'Other').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold text-slate-900">Reports & Analytics</h1>
        <div className="flex gap-2">
          <button type="button" onClick={() => exportRowsToExcel(summary, 'triveni_summary_report.xlsx', 'Summary')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer"><Download className="w-3.5 h-3.5" />Export Excel</button>
          <button type="button" onClick={() => window.print()} className="px-4 py-2 bg-white border border-slate-300 text-xs font-semibold rounded-lg cursor-pointer">Print Report</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-sm font-semibold mb-4">Institutional Record Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#14532D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="text-sm font-semibold">Student Gender Breakdown</h2>
          <div className="divide-y divide-slate-100 text-sm">
            <div className="py-2 flex justify-between"><span>Male</span><span className="font-mono tabular-nums font-semibold">{genderCounts.Male}</span></div>
            <div className="py-2 flex justify-between"><span>Female</span><span className="font-mono tabular-nums font-semibold">{genderCounts.Female}</span></div>
            <div className="py-2 flex justify-between"><span>Other</span><span className="font-mono tabular-nums font-semibold">{genderCounts.Other}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function UserManagementModule() {
  const { notify, isSuperAdmin } = useApp();
  const [users, setUsers] = useState<UserProfile[]>([]);

  const load = () => listCollection<UserProfile>('users', [], 100).then(setUsers).catch(() => {});
  useEffect(() => { load(); }, []);

  const changeRole = async (u: UserProfile, role: UserRole) => {
    if (!isSuperAdmin) {
      notify('Only Super Administrator can change user roles.', 'error');
      return;
    }
    await patchDocument('users', u.uid, { role });
    await logActivity('Users', 'CHANGE_ROLE', `${u.email} -> ${role}`);
    notify(`Updated role for ${u.email}.`, 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">User Management</h1>
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
            <tr><th className="py-3 px-4">User</th><th className="py-3 px-4">Email</th><th className="py-3 px-4">Role</th><th className="py-3 px-4">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.length === 0 ? <tr><td colSpan={4} className="p-6 text-slate-500 text-center">No users loaded or insufficient permission.</td></tr> : users.map((u) => (
              <tr key={u.uid}>
                <td className="py-3 px-4 font-medium">{u.displayName}</td>
                <td className="py-3 px-4 text-xs font-mono text-slate-600">{u.email}</td>
                <td className="py-3 px-4">
                  <select value={u.role} disabled={!isSuperAdmin} onChange={(e) => changeRole(u, e.target.value as UserRole)} className="px-2.5 py-1 border border-slate-300 rounded text-xs">
                    {['super_admin', 'principal', 'school_admin', 'teacher', 'accountant', 'exam_controller', 'content_editor', 'dept_head', 'student', 'parent'].map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </td>
                <td className="py-3 px-4 text-xs font-semibold text-[#14532D]">{u.active ? 'Active' : 'Inactive'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function RoleManagementModule() {
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Roles & Permissions (RBAC)</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SYSTEM_ROLES.map((r) => (
          <div key={r.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#14532D]">
              <Shield className="w-4 h-4" />
              <h2 className="font-semibold text-slate-900">{r.name}</h2>
            </div>
            <p className="text-xs text-slate-600">{r.description}</p>
            <p className="text-[11px] font-mono text-slate-500 pt-1">Permissions: {r.permissions.join(', ')}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FirebaseStatusModule() {
  const { firebaseConnected, refreshPublicData, notify } = useApp();
  const [initializing, setInitializing] = useState(false);

  const handleInit = async () => {
    setInitializing(true);
    try {
      await initializeOfficialSchoolDefaults();
      await refreshPublicData();
      notify('Official Triveni Secondary School defaults written to Firestore.', 'success');
    } catch (err) {
      console.error(err);
      notify('Initialization failed. Verify Super Admin / School Admin permissions.', 'error');
    } finally {
      setInitializing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Firebase Configuration Status</h1>
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-sm">
        <div className="flex items-center gap-2 text-[#14532D] font-semibold">
          <CheckCircle2 className="w-5 h-5" />
          <span>{firebaseConnected ? 'Cloud Firestore Connected' : 'Offline / Check Config'}</span>
        </div>
        <dl className="divide-y divide-slate-100 text-xs font-mono">
          <div className="py-2.5 flex justify-between gap-4"><dt className="text-slate-500">Project ID</dt><dd>{firebaseConfig.projectId}</dd></div>
          <div className="py-2.5 flex justify-between gap-4"><dt className="text-slate-500">Firestore Database ID</dt><dd>{firebaseConfig.firestoreDatabaseId}</dd></div>
          <div className="py-2.5 flex justify-between gap-4"><dt className="text-slate-500">Auth Domain</dt><dd>{firebaseConfig.authDomain}</dd></div>
          <div className="py-2.5 flex justify-between gap-4"><dt className="text-slate-500">Storage Bucket</dt><dd>{firebaseConfig.storageBucket}</dd></div>
          <div className="py-2.5 flex justify-between gap-4"><dt className="text-slate-500">Region</dt><dd>asia-south1 (Mumbai)</dd></div>
        </dl>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2 font-semibold text-slate-900">
          <Database className="w-4 h-4 text-[#14532D]" />
          Initialize Official School Defaults
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Writes the verified initial configuration for Triveni Secondary School (School Code 03450154, Principal Gyanendra Bahadur Karki, Tallo Katari, Katari–4, Udayapur), navigation items, homepage builder sections, hero slides, verified academic programs (Nursery–Grade 10, +2 Humanities, +2 Management, +2 Education), and RBAC role definitions directly into Firestore. Does not insert any fake students, fake teachers, or invented contact numbers.
        </p>
        <button
          type="button"
          onClick={handleInit}
          disabled={initializing}
          className="px-5 py-2.5 bg-[#14532D] text-white text-xs font-semibold rounded-lg hover:bg-[#166534] disabled:opacity-60 cursor-pointer"
        >
          {initializing ? 'Initializing Firestore...' : 'Initialize Official Defaults in Firestore'}
        </button>
      </div>
    </div>
  );
}

export function AuditLogsModule() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  useEffect(() => {
    listCollection<ActivityLog>('activityLogs', [orderBy('timestamp', 'desc')], 100).then(setLogs).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Audit Logs</h1>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {logs.length === 0 ? <p className="p-6 text-sm text-slate-500">No audit entries logged yet.</p> : logs.map((l) => (
          <div key={l.id} className="p-4 text-xs space-y-0.5">
            <div className="flex justify-between gap-2"><span className="font-semibold text-slate-900">{l.module} · {l.action}</span><span className="text-slate-400 tabular-nums">{new Date(l.timestamp).toLocaleString()}</span></div>
            <p className="text-slate-600">{l.details}</p>
            <p className="text-slate-400 font-mono">{l.actorEmail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BackupExportModule() {
  const { notify } = useApp();
  const [exporting, setExporting] = useState(false);

  const exportAll = async () => {
    setExporting(true);
    try {
      const collections = [
        'schoolSettings', 'navigation', 'homepageSections', 'sliders', 'programs',
        'pages', 'notices', 'events', 'media', 'downloads', 'smc', 'teachers', 'staff',
        'classes', 'subjects', 'students', 'examinations', 'results', 'admissions',
        'feeCategories', 'feeRecords', 'payments', 'scholarships', 'messages',
      ];
      const backup: Record<string, unknown> = { exportedAt: new Date().toISOString() };
      for (const col of collections) {
        backup[col] = await listCollection(col, [], 250).catch(() => []);
      }
      downloadJsonBackup(backup, `triveni_school_backup_${new Date().toISOString().slice(0, 10)}.json`);
      await logActivity('Backup', 'EXPORT_JSON', 'Downloaded full Firestore JSON backup.');
      notify('Full JSON backup downloaded.', 'success');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Backup & Data Export</h1>
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <p className="text-sm text-slate-600">
          Export a complete snapshot of accessible school website, academic, student, admission, and financial collections as a local JSON archive for safe record-keeping.
        </p>
        <button
          type="button"
          onClick={exportAll}
          disabled={exporting}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer"
        >
          <HardDriveDownload className="w-4 h-4" />
          {exporting ? 'Exporting Collections...' : 'Download Full JSON Backup'}
        </button>
      </div>
    </div>
  );
}
