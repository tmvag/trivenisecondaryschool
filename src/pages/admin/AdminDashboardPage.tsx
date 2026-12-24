import { useEffect, useState } from 'react';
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
import { ArrowRight, Database, Plus } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { countCollection, listCollection, orderBy, where } from '../../lib/db';
import { ActivityLog } from '../../lib/types';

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
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      countCollection('students'),
      countCollection('teachers'),
      countCollection('staff'),
      countCollection('classes'),
      countCollection('notices'),
      countCollection('admissions'),
      countCollection('events', [where('published', '==', true)]),
      countCollection('results', [where('published', '==', true)]),
      listCollection<ActivityLog>('activityLogs', [orderBy('timestamp', 'desc')], 10).catch(() => []),
    ])
      .then(([students, teachers, staff, classes, notices, admissions, events, results, recentLogs]) => {
        setCounts({ students, teachers, staff, classes, notices, admissions, events, results });
        setLogs(recentLogs);
      })
      .catch(() => notify('Could not load some dashboard counts.', 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  const kpis = [
    { label: 'Total Students', value: counts.students, to: '/admin/students' },
    { label: 'Teachers', value: counts.teachers, to: '/admin/teachers' },
    { label: 'Staff', value: counts.staff, to: '/admin/staff' },
    { label: 'Classes', value: counts.classes, to: '/admin/classes' },
    { label: 'Notices', value: counts.notices, to: '/admin/notices' },
    { label: 'Admissions', value: counts.admissions, to: '/admin/admissions' },
    { label: 'Published Events', value: counts.events, to: '/admin/events' },
    { label: 'Published Results', value: counts.results, to: '/admin/results' },
  ];

  const chartData = [
    { name: 'Students', count: counts.students },
    { name: 'Teachers', count: counts.teachers },
    { name: 'Staff', count: counts.staff },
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
            to="/admin/notices"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg hover:bg-[#166534]"
          >
            <Plus className="w-3.5 h-3.5" />
            Publish Notice
          </Link>
          <Link
            to="/admin/firebase-status"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50"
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
            className="bg-white border border-slate-200 rounded-xl p-5 hover:border-[#14532D] transition-colors flex flex-col justify-between"
          >
            <p className="text-xs font-medium text-slate-500">{k.label}</p>
            <div className="flex items-end justify-between mt-3">
              <p className="font-display text-3xl font-semibold text-slate-900 tabular-nums">
                {loading ? '—' : k.value}
              </p>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Records Overview (Live Firestore)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#14532D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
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
