import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Download,
  GraduationCap,
  KeyRound,
  LogOut,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';
import { useApp } from '../../contexts/AppContext';
import { listPublicCollection, where } from '../../lib/db';
import {
  clearPortalSession,
  restorePortalSession,
  verifyAndSignInWithCode,
} from '../../lib/portalAuth';
import {
  DownloadItem,
  Notice,
  PortalCodeRecord,
  SchoolEvent,
} from '../../lib/types';

function CodeLoginCard({
  role,
  title,
  subtitle,
  placeholder,
  loading,
  error,
  onSubmit,
}: {
  role: 'student' | 'parent';
  title: string;
  subtitle: string;
  placeholder: string;
  loading: boolean;
  error: string;
  onSubmit: (code: string) => void;
}) {
  const [code, setCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(code);
  };

  return (
    <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-2xl p-8 space-y-6 card-3d animate-fade-up">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 mx-auto rounded-xl bg-[#F0FDF4] text-[#14532D] flex items-center justify-center">
          {role === 'student' ? <GraduationCap className="w-6 h-6" /> : <Users className="w-6 h-6" />}
        </div>
        <h2 className="font-display text-2xl font-semibold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-600">{subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
          <span>{role === 'student' ? 'Unique Student Login Code' : 'Unique Parent Login Code'}</span>
          <div className="relative">
            <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              required
              autoComplete="off"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder={placeholder}
              className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg text-sm font-mono tracking-wider uppercase focus:outline-none focus:ring-2 focus:ring-[#14532D]"
            />
          </div>
        </label>

        {error && (
          <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !code.trim()}
          className="w-full py-3 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#166534] disabled:opacity-60 btn-lift cursor-pointer"
        >
          {loading ? 'Verifying Code...' : `Sign In to ${role === 'student' ? 'Student' : 'Parent'} Portal`}
        </button>
      </form>

      <div className="flex items-center gap-2 text-xs text-slate-500 pt-2 border-t border-slate-100">
        <ShieldCheck className="w-4 h-4 text-[#14532D] shrink-0" />
        <span>No email or password is required. Use the access code printed on the official school information card.</span>
      </div>
    </div>
  );
}

function StudentProfileSummary({ record }: { record: PortalCodeRecord }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 card-lift animate-fade-up">
      <div className="flex flex-wrap items-center gap-5 border-b border-slate-100 pb-5">
        {record.photoUrl ? (
          <SafeImage
            src={record.photoUrl}
            alt={record.fullName}
            className="w-20 h-20 rounded-xl object-cover border border-slate-200 shrink-0"
          />
        ) : (
          <div className="w-20 h-20 rounded-xl bg-[#F0FDF4] text-[#14532D] font-display text-2xl font-semibold flex items-center justify-center border border-[#14532D]/15 shrink-0">
            {record.fullName.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold text-slate-900">{record.fullName}</h2>
          {record.nameNe && <p className="font-nepali text-sm text-slate-600">{record.nameNe}</p>}
          <p className="text-sm font-medium text-[#14532D]">
            {record.faculty} · {record.grade}{record.section ? ` (${record.section})` : ''}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <dt className="text-slate-500">Student ID</dt>
          <dd className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">{record.studentId}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Admission No</dt>
          <dd className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">{record.admissionNo || '—'}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Roll Number</dt>
          <dd className="font-semibold text-slate-900 mt-0.5 tabular-nums">{record.rollNo || '—'}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Academic Year</dt>
          <dd className="font-semibold text-slate-900 mt-0.5 tabular-nums">{record.academicYear || '—'}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Enrollment Status</dt>
          <dd className="font-semibold text-[#14532D] mt-0.5">{record.enrollmentStatus}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Symbol Number</dt>
          <dd className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">{record.symbolNo || '—'}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Date of Birth</dt>
          <dd className="font-semibold text-slate-900 mt-0.5 tabular-nums">
            {record.dobBs ? `${record.dobBs} BS` : record.dobAd || '—'}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Contact Number</dt>
          <dd className="font-semibold text-slate-900 mt-0.5 tabular-nums">{record.contactNumber || '—'}</dd>
        </div>
      </dl>

      {record.address && (
        <div className="pt-3 border-t border-slate-100 text-xs text-slate-600">
          <span className="font-semibold text-slate-800">Address:</span> {record.address}
        </div>
      )}
    </div>
  );
}

function GuardianDetailsCard({ record }: { record: PortalCodeRecord }) {
  const parents = record.parents && record.parents.length > 0 ? record.parents : [];
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 card-lift">
      <h3 className="font-semibold text-slate-900">Parent / Guardian Details</h3>
      {parents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {parents.map((p, idx) => (
            <div key={p.id || idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <p className="font-semibold text-slate-900">{p.relationship || 'Parent/Guardian'}</p>
              {p.fatherName && <p><span className="text-slate-500">Father:</span> {p.fatherName}</p>}
              {p.motherName && <p><span className="text-slate-500">Mother:</span> {p.motherName}</p>}
              {p.guardianName && <p><span className="text-slate-500">Guardian:</span> {p.guardianName}</p>}
              {p.contactNumber && <p><span className="text-slate-500">Contact:</span> <span className="tabular-nums">{p.contactNumber}</span></p>}
              {p.email && <p><span className="text-slate-500">Email:</span> {p.email}</p>}
              {p.permanentAddress && <p><span className="text-slate-500">Address:</span> {p.permanentAddress}</p>}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-xs text-slate-700 space-y-1">
          <p><strong>Guardian:</strong> {record.guardianName || '—'}</p>
          <p><strong>Contact:</strong> {record.guardianPhone || '—'}</p>
        </div>
      )}
    </div>
  );
}

export function StudentPortalPage() {
  const { settings, t } = useApp();
  const [record, setRecord] = useState<PortalCodeRecord | null>(null);
  const [checking, setChecking] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notices, setNotices] = useState<Notice[]>([]);
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);

  useEffect(() => {
    Promise.all([
      restorePortalSession('student'),
      listPublicCollection<Notice>('notices', [where('published', '==', true)], 8),
      listPublicCollection<DownloadItem>('downloads', [where('published', '==', true)], 8),
    ])
      .then(([session, n, d]) => {
        setRecord(session);
        setNotices(n);
        setDownloads(d);
      })
      .finally(() => setChecking(false));
  }, []);

  const handleLogin = async (code: string) => {
    setError('');
    setSubmitting(true);
    try {
      const next = await verifyAndSignInWithCode(code, 'student');
      setRecord(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify Student Code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearPortalSession('student');
    setRecord(null);
    setError('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#14532D]">{settings.nameEn}</p>
          <h1 className="font-display text-3xl font-semibold text-slate-900">
            {t('Student Portal', 'विद्यार्थी पोर्टल')}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {t('Sign in with your unique Student Code to view your profile, notices, downloads, and results.', 'आफ्नो विद्यार्थी कोड प्रयोग गरी विवरण, सूचना र नतिजा हेर्नुहोस्।')}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/portal/parent" className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 btn-lift">
            {t('Parent Portal', 'अभिभावक पोर्टल')}
          </Link>
          {record && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold btn-lift cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />Sign Out
            </button>
          )}
        </div>
      </div>

      {checking ? (
        <div className="h-56 rounded-2xl skeleton-shimmer" />
      ) : !record ? (
        <CodeLoginCard
          role="student"
          title={t('Student Code Sign In', 'विद्यार्थी कोड लगइन')}
          subtitle={t('Enter the unique code issued by Triveni Secondary School.', 'विद्यालयबाट प्रदान गरिएको अद्वितीय विद्यार्थी कोड प्रविष्ट गर्नुहोस्।')}
          placeholder="TSS-S-XXXX-XXXX"
          loading={submitting}
          error={error}
          onSubmit={handleLogin}
        />
      ) : (
        <div className="space-y-6">
          <StudentProfileSummary record={record} />
          <GuardianDetailsCard record={record} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 card-lift">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-slate-900">{t('Latest Notices', 'ताजा सूचनाहरू')}</h3>
                <Link to="/results" className="text-xs font-semibold text-[#14532D] hover:underline">
                  {t('Check Results', 'नतिजा हेर्नुहोस्')} →
                </Link>
              </div>
              {notices.length === 0 ? (
                <p className="text-xs text-slate-500">No published notices yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {notices.map((n) => (
                    <Link key={n.id} to={`/notices/${n.id}`} className="block py-2.5 text-sm hover:text-[#14532D]">
                      <p className="font-medium">{t(n.titleEn, n.titleNe)}</p>
                      <p className="text-xs text-slate-500 tabular-nums">{n.publishDateBs || n.publishDate}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 card-lift">
              <h3 className="font-semibold text-slate-900">{t('Study Downloads & Routines', 'पाठ्यक्रम र डाउनलोड')}</h3>
              {downloads.length === 0 ? (
                <p className="text-xs text-slate-500">No documents uploaded yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {downloads.map((d) => (
                    <a key={d.id} href={d.fileUrl} target="_blank" rel="noreferrer" className="py-2.5 flex justify-between items-center text-sm hover:text-[#14532D]">
                      <span className="truncate pr-2">{d.title}</span>
                      <Download className="w-4 h-4 shrink-0" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ParentPortalPage() {
  const { settings, t } = useApp();
  const [record, setRecord] = useState<PortalCodeRecord | null>(null);
  const [checking, setChecking] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notices, setNotices] = useState<Notice[]>([]);
  const [events, setEvents] = useState<SchoolEvent[]>([]);
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);

  useEffect(() => {
    Promise.all([
      restorePortalSession('parent'),
      listPublicCollection<Notice>('notices', [where('published', '==', true)], 6),
      listPublicCollection<SchoolEvent>('events', [where('published', '==', true)], 6),
      listPublicCollection<DownloadItem>('downloads', [where('published', '==', true)], 6),
    ])
      .then(([session, n, e, d]) => {
        setRecord(session);
        setNotices(n);
        setEvents(e);
        setDownloads(d);
      })
      .finally(() => setChecking(false));
  }, []);

  const handleLogin = async (code: string) => {
    setError('');
    setSubmitting(true);
    try {
      const next = await verifyAndSignInWithCode(code, 'parent');
      setRecord(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify Parent Code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearPortalSession('parent');
    setRecord(null);
    setError('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#14532D]">{settings.nameEn}</p>
          <h1 className="font-display text-3xl font-semibold text-slate-900">
            {t('Parent / Guardian Portal', 'अभिभावक पोर्टल')}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {t('Sign in with your unique Parent Code to view your child’s profile, notices, events, and results.', 'आफ्नो अभिभावक कोड प्रयोग गरी बालबालिकाको विवरण र सूचना हेर्नुहोस्।')}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/portal/student" className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 btn-lift">
            {t('Student Portal', 'विद्यार्थी पोर्टल')}
          </Link>
          {record && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold btn-lift cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />Sign Out
            </button>
          )}
        </div>
      </div>

      {checking ? (
        <div className="h-56 rounded-2xl skeleton-shimmer" />
      ) : !record ? (
        <CodeLoginCard
          role="parent"
          title={t('Parent Code Sign In', 'अभिभावक कोड लगइन')}
          subtitle={t('Enter the unique Parent Code linked to your child’s student record.', 'तपाईंको बालबालिकाको रेकर्डसँग जोडिएको अभिभावक कोड प्रविष्ट गर्नुहोस्।')}
          placeholder="TSS-P-XXXX-XXXX"
          loading={submitting}
          error={error}
          onSubmit={handleLogin}
        />
      ) : (
        <div className="space-y-6">
          <StudentProfileSummary record={record} />
          <GuardianDetailsCard record={record} />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 card-lift">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-slate-900">{t('School Notices', 'विद्यालय सूचना')}</h3>
                <Link to="/results" className="text-xs font-semibold text-[#14532D] hover:underline">
                  {t('Results', 'नतिजा')} →
                </Link>
              </div>
              {notices.length === 0 ? (
                <p className="text-xs text-slate-500">No notices published yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {notices.map((n) => (
                    <Link key={n.id} to={`/notices/${n.id}`} className="block py-2.5 hover:text-[#14532D]">
                      <p className="font-semibold text-slate-900">{t(n.titleEn, n.titleNe)}</p>
                      <p className="text-slate-500 tabular-nums mt-0.5">{n.publishDateBs || n.publishDate}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 card-lift">
              <h3 className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#14532D]" />
                {t('Upcoming Events', 'आगामी कार्यक्रम')}
              </h3>
              {events.length === 0 ? (
                <p className="text-xs text-slate-500">No upcoming events published yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {events.map((e) => (
                    <div key={e.id} className="py-2.5">
                      <p className="font-semibold text-slate-900">{e.titleEn}</p>
                      <p className="text-slate-500 tabular-nums mt-0.5">{e.dateBs || e.dateAd}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 card-lift">
              <h3 className="font-semibold text-slate-900">{t('Forms & Downloads', 'फारम र डाउनलोड')}</h3>
              {downloads.length === 0 ? (
                <p className="text-xs text-slate-500">No documents available yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {downloads.map((d) => (
                    <a key={d.id} href={d.fileUrl} target="_blank" rel="noreferrer" className="py-2.5 flex justify-between items-center hover:text-[#14532D]">
                      <span className="truncate pr-2 font-medium">{d.title}</span>
                      <Download className="w-4 h-4 shrink-0" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
