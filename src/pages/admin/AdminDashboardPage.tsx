import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Database, Plus, UserPlus } from 'lucide-react';
import { AnimatedCounter } from '../../components/AnimatedCounter';
import { useApp } from '../../contexts/AppContext';
import { countCollection, listCollection, orderBy, where } from '../../lib/db';
import { FACULTY_OPTIONS } from '../../lib/defaults';
import { ActivityLog, Student, StudentCredentials } from '../../lib/types';

export function AdminDashboardPage() {
  const { settings, firebaseConnected, notify } = useApp();
  const [counts, setCounts] = useState({
    students: 0,
    teachers: 0,
    staff: 0,
    classes: 0,
    notices: 0,
    admissions: 0,
    events: 0,
    results: 0,
  });
  const [students, setStudents] = useState<Student[]>([]);
  const [credentials, setCredentials] = useState<StudentCredentials[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      listCollection<Student>('students', [], 500).catch(() => []),
      listCollection<StudentCredentials>('studentCredentials', [], 500).catch(() => []),
      countCollection('teachers'),
      countCollection('staff'),
      countCollection('classes'),
      countCollection('notices'),
      countCollection('admissions'),
      countCollection('events', [where('published', '==', true)]),
      countCollection('results', [where('published', '==', true)]),
      listCollection<ActivityLog>('activityLogs', [orderBy('timestamp', 'desc')], 10).catch(() => []),
    ])
      .then(([stuList, credList, teachers, staff, classes, notices, admissions, events, results, recentLogs]) => {
        setStudents(stuList);
        setCredentials(credList);
        setCounts({
          students: stuList.length,
          teachers,
          staff,
          classes,
          notices,
          admissions,
          events,
          results,
        });
        setLogs(recentLogs);
      })
      .catch(() => notify('Could not load some dashboard counts.', 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  const totalParents = useMemo(
    () =>
      students.reduce((sum, s) => {
        if (s.parents && s.parents.length > 0) return sum + s.parents.length;
        return sum + (s.guardianName?.trim() ? 1 : 0);
      }, 0),
    [students],
  );

  const activeStudentAccounts = useMemo(
    () => credentials.filter((c) => c.studentCodeActive).length,
    [credentials],
  );

  const activeParentAccounts = useMemo(
    () => credentials.filter((c) => c.parentCodeActive).length,
    [credentials],
  );

  const facultyChartData = useMemo(() => {
    const map: Record<string, number> = {};
    for (const f of FACULTY_OPTIONS) {
      map[f.name] = 0;
    }
    for (const s of students) {
      const key = s.faculty || 'General (School Level)';
      map[key] = (map[key] || 0) + 1;
    }
    return Object.entries(map).map(([name, count]) => ({
      name: name.replace(' (School Level)', ''),
      count,
    }));
  }, [students]);

  const classChartData = useMemo(() => {
    const order = [
      'Nursery', 'LKG', 'UKG',
      'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8',
      'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12',
    ];
    const map: Record<string, number> = {};
    for (const s of students) {
      const cls = s.grade || 'Unspecified';
      map[cls] = (map[cls] || 0) + 1;
    }
    return Object.entries(map)
      .sort(([a], [b]) => {
        const ia = order.indexOf(a);
        const ib = order.indexOf(b);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      })
      .map(([name, count]) => ({ name, count }));
  }, [students]);

  const kpis = [
    { label: 'Total Students', value: counts.students, to: '/admin/students' },
    { label: 'Total Parents / Guardians', value: totalParents, to: '/admin/students' },
    { label: 'Active Student Accounts', value: activeStudentAccounts, to: '/admin/students' },
    { label: 'Active Parent Accounts', value: activeParentAccounts, to: '/admin/students' },
    { label: 'Teachers', value: counts.teachers, to: '/admin/teachers' },
    { label: 'Notices', value: counts.notices, to: '/admin/notices' },
    { label: 'Admissions', value: counts.admissions, to: '/admin/admissions' },
    { label: 'Published Results', value: counts.results, to: '/admin/results' },
  ];

  const recordsChartData = [
    { name: 'Students', count: counts.students },
    { name: 'Parents', count: totalParents },
    { name: 'Teachers', count: counts.teachers },
    { name: 'Notices', count: counts.notices },
    { name: 'Admissions', count: counts.admissions },
    { name: 'Results', count: counts.results },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
            {settings.nameEn}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Live Firestore overview · School Code {settings.schoolCode} · {firebaseConnected ? 'Database Connected' : 'Connection Check Pending'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/students"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg hover:bg-[#166534] btn-lift"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Manage Students
          </Link>
          <Link
            to="/admin/notices"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 btn-lift"
          >
            <Plus className="w-3.5 h-3.5" />
            Publish Notice
          </Link>
          <Link
            to="/admin/firebase-status"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 btn-lift"
          >
            <Database className="w-3.5 h-3.5" />
            Firebase Setup
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <Link
            key={k.label}
            to={k.to}
            className="bg-white border border-slate-200 rounded-xl p-5 hover:border-[#14532D] card-lift flex flex-col justify-between"
          >
            <p className="text-xs font-medium text-slate-500">{k.label}</p>
            <div className="flex items-end justify-between mt-3">
              <p className="font-display text-3xl font-semibold text-slate-900 tabular-nums">
                {loading ? '—' : <AnimatedCounter value={k.value} />}
              </p>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </div>
          </Link>
        ))}
      </div>

      {/* Faculty & Class Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 card-lift">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Students by Faculty</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={facultyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={50} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#14532D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 card-lift">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Students by Class</h2>
          {classChartData.length === 0 ? (
            <p className="text-sm text-slate-500 h-64 flex items-center justify-center text-center">
              Register students to view class-level enrollment counts.
            </p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={classChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#CA8A04" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 card-lift">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Records Overview (Live Firestore)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={recordsChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#14532D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 card-lift">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Activity Logs</h2>
            <Link to="/admin/audit-logs" className="text-xs font-semibold text-[#14532D] hover:underline">
              View All
            </Link>
          </div>
          {logs.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No administrative actions recorded yet. Run setup in Firebase Status to initialize official defaults.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {logs.map((l) => (
                <div key={l.id} className="py-2.5 space-y-0.5">
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-slate-900">{l.module} · {l.action}</span>
                    <span className="text-slate-400 tabular-nums shrink-0">{new Date(l.timestamp).toLocaleDateString()}</span>
                  </div>
                  <p className="text-slate-600 line-clamp-1">{l.details}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
