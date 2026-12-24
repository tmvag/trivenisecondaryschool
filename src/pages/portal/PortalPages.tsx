import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, LogOut, User } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatNpr } from '../../lib/bsCalendar';
import { listPublicCollection, where } from '../../lib/db';
import { signInWithGoogle, signOutUser } from '../../lib/firebase';
import {
  AttendanceRecord,
  DownloadItem,
  FeeRecord,
  Notice,
  SchoolEvent,
  Student,
} from '../../lib/types';

export function StudentPortalPage() {
  const { authReady, user, settings, t } = useApp();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [studentRecords, setStudentRecords] = useState<Student[]>([]);

  useEffect(() => {
    listPublicCollection<Notice>('notices', [where('published', '==', true)], 8).then(setNotices);
    listPublicCollection<DownloadItem>('downloads', [where('published', '==', true)], 8).then(setDownloads);
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    listPublicCollection<Student>('students', [where('linkedUserId', '==', user.uid)], 5).then(setStudentRecords);
  }, [authReady, user]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#14532D]">{settings.nameEn}</p>
          <h1 className="font-display text-3xl font-semibold text-slate-900">
            {t('Student Portal', 'विद्यार्थी पोर्टल')}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {t('Read-only access to notices, results, downloads, and linked student records.', 'सूचना, नतिजा, डाउनलोड तथा विद्यार्थी विवरण हेर्ने पोर्टल।')}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/portal/parent" className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50">
            {t('Switch to Parent Portal', 'अभिभावक पोर्टल')}
          </Link>
          {user ? (
            <button type="button" onClick={() => signOutUser()} className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold cursor-pointer">
              <LogOut className="w-3.5 h-3.5" />Sign Out
            </button>
          ) : (
            <button type="button" onClick={() => signInWithGoogle()} className="px-4 py-2 bg-[#14532D] text-white rounded-lg text-xs font-semibold cursor-pointer">
              {t('Sign in with Google', 'गुगलबाट लगइन गर्नुहोस्')}
            </button>
          )}
        </div>
      </div>

      {user && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#F0FDF4] text-[#14532D] flex items-center justify-center"><User className="w-5 h-5" /></div>
            <div>
              <p className="font-semibold text-slate-900">{user.displayName || user.email}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
          </div>
          {studentRecords.length === 0 ? (
            <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
              Your account is signed in, but not yet linked to a student ID by the school office. You can still check published results using your symbol number.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-sm">
              {studentRecords.map((s) => (
                <div key={s.id} className="border border-slate-200 rounded-lg p-4">
                  <p className="font-semibold">{s.fullName}</p>
                  <p className="text-xs text-slate-600">{s.grade} {s.section} · ID: {s.studentId}</p>
                  {s.symbolNo && <p className="text-xs text-[#14532D] font-mono mt-1">Symbol: {s.symbolNo}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-slate-900">{t('Latest Notices', 'ताजा सूचनाहरू')}</h2>
            <Link to="/results" className="text-xs font-semibold text-[#14532D] hover:underline">{t('Check Results', 'नतिजा हेर्नुहोस्')} →</Link>
          </div>
          {notices.length === 0 ? <p className="text-xs text-slate-500">No published notices yet.</p> : (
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

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-slate-900">{t('Study Downloads & Routines', 'पाठ्यक्रम र डाउनलोड')}</h2>
          {downloads.length === 0 ? <p className="text-xs text-slate-500">No documents uploaded yet.</p> : (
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
  );
}

export function ParentPortalPage() {
  const { authReady, user, settings, t } = useApp();
  const [children, setChildren] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [events, setEvents] = useState<SchoolEvent[]>([]);

  useEffect(() => {
    listPublicCollection<SchoolEvent>('events', [where('published', '==', true)], 6).then(setEvents);
  }, []);

  useEffect(() => {
    if (!authReady || !user?.email) return;
    listPublicCollection<Student>('students', [where('parentEmail', '==', user.email)], 10).then(setChildren);
    listPublicCollection<AttendanceRecord>('attendance', [where('parentEmail', '==', user.email)], 20).then(setAttendance);
    listPublicCollection<FeeRecord>('feeRecords', [where('parentEmail', '==', user.email)], 20).then(setFees);
  }, [authReady, user]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#14532D]">{settings.nameEn}</p>
          <h1 className="font-display text-3xl font-semibold text-slate-900">
            {t('Parent / Guardian Portal', 'अभिभावक पोर्टल')}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {t('Read-only access to linked children profiles, attendance, published results, and fee status.', 'आफ्ना बालबालिकाको विवरण, हाजिरी र शुल्क स्थिति हेर्नुहोस्।')}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/portal/student" className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50">
            {t('Student Portal', 'विद्यार्थी पोर्टल')}
          </Link>
          {user ? (
            <button type="button" onClick={() => signOutUser()} className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold cursor-pointer">
              <LogOut className="w-3.5 h-3.5" />Sign Out
            </button>
          ) : (
            <button type="button" onClick={() => signInWithGoogle()} className="px-4 py-2 bg-[#14532D] text-white rounded-lg text-xs font-semibold cursor-pointer">
              {t('Sign in with Google', 'गुगलबाट लगइन गर्नुहोस्')}
            </button>
          )}
        </div>
      </div>

      {!user ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <p className="text-sm text-slate-600">
            Sign in with the Google email registered on your child&apos;s student record to view linked profiles, attendance, and fee information.
          </p>
          <button type="button" onClick={() => signInWithGoogle()} className="px-6 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-lg cursor-pointer">
            Sign in with Google
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h2 className="font-semibold text-slate-900">Linked Children ({children.length})</h2>
            {children.length === 0 ? (
              <p className="text-xs text-slate-500">
                No student records are currently linked to <strong>{user.email}</strong>. Contact the school administration to link your email on the student profile.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {children.map((c) => (
                  <div key={c.id} className="border border-slate-200 rounded-lg p-4 text-sm">
                    <p className="font-semibold">{c.fullName}</p>
                    <p className="text-xs text-slate-600">{c.grade} {c.section} · ID: {c.studentId}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <h2 className="font-semibold text-slate-900">Recent Attendance</h2>
              {attendance.length === 0 ? <p className="text-xs text-slate-500">No attendance records linked yet.</p> : (
                <div className="divide-y divide-slate-100 text-xs">
                  {attendance.map((a) => (
                    <div key={a.id} className="py-2 flex justify-between">
                      <span>{a.targetName} · {a.dateBs || a.dateAd}</span>
                      <span className="font-semibold text-[#14532D]">{a.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <h2 className="font-semibold text-slate-900">Fee Summary (NPR)</h2>
              {fees.length === 0 ? <p className="text-xs text-slate-500">No fee records linked yet.</p> : (
                <div className="divide-y divide-slate-100 text-xs font-mono tabular-nums">
                  {fees.map((f) => (
                    <div key={f.id} className="py-2 flex justify-between">
                      <span>{f.studentName} · {f.categoryName}</span>
                      <span>{formatNpr(f.amountDueNpr - f.amountPaidNpr)} due ({f.status})</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h2 className="font-semibold text-slate-900">Upcoming School Events</h2>
            {events.length === 0 ? <p className="text-xs text-slate-500">No upcoming events published yet.</p> : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {events.map((e) => (
                  <div key={e.id} className="border border-slate-200 rounded-lg p-3">
                    <p className="font-semibold text-slate-900">{e.titleEn}</p>
                    <p className="text-slate-500 mt-0.5 tabular-nums">{e.dateBs || e.dateAd}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
