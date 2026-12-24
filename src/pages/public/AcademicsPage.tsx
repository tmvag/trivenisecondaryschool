import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Download } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { listPublicCollection, where } from '../../lib/db';
import { ClassRoom, DownloadItem, Subject } from '../../lib/types';

export function AcademicsPage() {
  const { programs, settings, t } = useApp();
  const [classes, setClasses] = useState<ClassRoom[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [syllabus, setSyllabus] = useState<DownloadItem[]>([]);

  useEffect(() => {
    Promise.all([
      listPublicCollection<ClassRoom>('classes', [], 40),
      listPublicCollection<Subject>('subjects', [], 80),
      listPublicCollection<DownloadItem>('downloads', [where('published', '==', true)], 20),
    ]).then(([cls, sub, dls]) => {
      setClasses(cls.sort((a, b) => (a.order || 0) - (b.order || 0)));
      setSubjects(sub);
      setSyllabus(
        dls.filter((d) => ['Syllabus', 'Class Routine', 'Academic Calendar'].includes(d.category)),
      );
    });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-[#14532D]">{settings.affiliation}</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 mt-1">
          {t('Academic Programs', 'शैक्षिक कार्यक्रमहरू')}
        </h1>
        <p className="text-slate-600 mt-2 max-w-2xl">
          {t(
            'Official levels and NEB-affiliated +2 streams offered at Triveni Secondary School.',
            'त्रिवेणी माध्यमिक विद्यालयमा सञ्चालित आधिकारिक तह तथा संकायहरू।',
          )}
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {programs.map((prog, i) => (
          <div key={prog.id} className="card-3d bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono text-[#14532D] tabular-nums mb-1">0{i + 1}. {prog.level}</p>
              <h2 className="font-display text-2xl font-semibold text-slate-900">{t(prog.nameEn, prog.nameNe)}</h2>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">{t(prog.descriptionEn, prog.descriptionNe)}</p>
            </div>
            <div className="pt-4 mt-6 border-t border-slate-100 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500">{prog.affiliation}</span>
              <Link to="/admissions" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0">
                {t('Apply for Admission', 'भर्ना आवेदन')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ))}
      </section>

      {classes.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            {t('Classes & Sections', 'कक्षा तथा सेक्सनहरू')}
          </h2>
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">{t('Grade / Class', 'कक्षा')}</th>
                  <th className="py-3 px-4 font-semibold">{t('Level', 'तह')}</th>
                  <th className="py-3 px-4 font-semibold">{t('Stream', 'संकाय')}</th>
                  <th className="py-3 px-4 font-semibold">{t('Sections', 'सेक्सन')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {classes.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 px-4 font-medium text-slate-900">{c.name}</td>
                    <td className="py-3 px-4 text-slate-600">{c.level}</td>
                    <td className="py-3 px-4 text-slate-600">{c.stream || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{c.sections?.join(', ') || 'A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {subjects.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            {t('Subject Directory', 'विषय सूची')}
          </h2>
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">{t('Code', 'कोड')}</th>
                  <th className="py-3 px-4 font-semibold">{t('Subject', 'विषय')}</th>
                  <th className="py-3 px-4 font-semibold">{t('Grade', 'कक्षा')}</th>
                  <th className="py-3 px-4 font-semibold text-right">{t('Full / Pass Marks', 'पूर्णाङ्क / उत्तीर्णाङ्क')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subjects.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums">{s.code}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{t(s.name, s.nameNe)}</td>
                    <td className="py-3 px-4 text-slate-600">{s.grade} {s.stream ? `(${s.stream})` : ''}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">{s.fullMarks} / {s.passMarks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-slate-900">
          {t('Syllabus, Routines & Academic Calendar', 'पाठ्यक्रम, तालिका र शैक्षिक क्यालेन्डर')}
        </h2>
        {syllabus.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
            <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            {t('No routines or syllabi have been uploaded yet. Administrators can publish them under Admin → Downloads.', 'हालसम्म कुनै पाठ्यक्रम वा तालिका अपलोड भएको छैन।')}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {syllabus.map((docItem) => (
              <div key={docItem.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#14532D]">{docItem.category}</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{docItem.title}</p>
                </div>
                <a
                  href={docItem.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-[#14532D] hover:bg-[#F0FDF4]"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t('Download', 'डाउनलोड')}
                </a>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
