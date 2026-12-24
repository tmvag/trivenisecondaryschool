import React, { useEffect, useState } from 'react';
import { Printer, Search } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { listPublicCollection, where } from '../../lib/db';
import { Examination, PublishedResult } from '../../lib/types';
import { BrandEmblem } from '../../components/BrandEmblem';

export function ResultsPage() {
  const { settings, t } = useApp();
  const [exams, setExams] = useState<Examination[]>([]);
  const [examName, setExamName] = useState('');
  const [symbolNo, setSymbolNo] = useState('');
  const [result, setResult] = useState<PublishedResult | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    listPublicCollection<Examination>('examinations', [where('published', '==', true)], 30).then((res) => {
      setExams(res);
      if (res.length > 0) setExamName(res[0].name);
    });
  }, []);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = symbolNo.trim();
    if (!cleaned) return;
    setLoading(true);
    setSearched(true);
    try {
      const filters = [where('published', '==', true), where('symbolNo', '==', cleaned)];
      if (examName) filters.push(where('examName', '==', examName));
      const found = await listPublicCollection<PublishedResult>('results', filters, 5);
      setResult(found[0] || null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-6 no-print">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900">
          {t('Examination & Results Portal', 'परीक्षा तथा नतिजा पोर्टल')}
        </h1>
        <p className="text-slate-600 mt-2">
          {t(
            'Check published examination marksheets by symbol number. Private student records are never exposed publicly.',
            'सिम्बोल नम्बर मार्फत प्रकाशित परीक्षा नतिजा हेर्नुहोस्।',
          )}
        </p>
      </div>

      <form onSubmit={handleLookup} className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end no-print">
        <div className="sm:col-span-5">
          <label className="block text-xs font-medium text-slate-700 mb-1">{t('Examination', 'परीक्षा')}</label>
          <select
            value={examName}
            onChange={(e) => setExamName(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
          >
            <option value="">{t('Any Published Examination', 'कुनै पनि प्रकाशित परीक्षा')}</option>
            {exams.map((ex) => (
              <option key={ex.id} value={ex.name}>
                {ex.name} ({ex.session} · {ex.grade})
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-4">
          <label className="block text-xs font-medium text-slate-700 mb-1">{t('Symbol Number', 'सिम्बोल नम्बर')} *</label>
          <input
            type="text"
            required
            value={symbolNo}
            onChange={(e) => setSymbolNo(e.target.value)}
            placeholder="e.g. 03450101"
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm font-mono"
          />
        </div>
        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#166534] cursor-pointer"
          >
            <Search className="w-4 h-4" />
            {loading ? t('Searching...', 'खोज्दै...') : t('View Result', 'नतिजा हेर्नुहोस्')}
          </button>
        </div>
      </form>

      {searched && !loading && !result && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-6 text-sm no-print">
          {t(
            'No published result found for that symbol number. Ensure the examination results have been published by the Examination Controller.',
            'उक्त सिम्बोल नम्बरको प्रकाशित नतिजा फेला परेन।',
          )}
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div className="flex justify-end no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              {t('Print Official Marksheet', 'मार्कसिट प्रिन्ट गर्नुहोस्')}
            </button>
          </div>

          <div className="bg-white border-2 border-[#14532D] rounded-xl p-6 sm:p-10 space-y-6">
            <div className="flex items-center gap-4 border-b border-slate-200 pb-5">
              <BrandEmblem src={settings.logoUrl} alt={settings.nameEn} size="lg" />
              <div className="flex-1 text-center pr-12">
                <p className="font-nepali text-sm font-semibold text-[#14532D]">{settings.nameNe}</p>
                <h2 className="font-display text-2xl font-bold text-slate-900">{settings.nameEn}</h2>
                <p className="text-xs text-slate-600">{settings.addressEn} · School Code: {settings.schoolCode}</p>
                <p className="text-sm font-semibold text-[#14532D] mt-2">{result.examName} — {t('Grade Sheet / Result', 'ग्रेड सिट')}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div><p className="text-xs text-slate-500">{t('Student Name', 'विद्यार्थीको नाम')}</p><p className="font-semibold text-slate-900">{result.studentName}</p></div>
              <div><p className="text-xs text-slate-500">{t('Symbol Number', 'सिम्बोल नं.')}</p><p className="font-mono font-semibold tabular-nums">{result.symbolNo}</p></div>
              <div><p className="text-xs text-slate-500">{t('Grade', 'कक्षा')}</p><p className="font-semibold">{result.grade}</p></div>
              <div><p className="text-xs text-slate-500">{t('Academic Session', 'शैक्षिक सत्र')}</p><p className="font-semibold tabular-nums">{result.session}</p></div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F0FDF4] text-xs text-[#14532D] border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold">{t('Subject', 'विषय')}</th>
                    <th className="py-2.5 px-4 font-semibold text-right">{t('Full', 'पूर्णाङ्क')}</th>
                    <th className="py-2.5 px-4 font-semibold text-right">{t('Pass', 'उत्तीर्णाङ्क')}</th>
                    <th className="py-2.5 px-4 font-semibold text-right">{t('Obtained', 'प्राप्ताङ्क')}</th>
                    <th className="py-2.5 px-4 font-semibold text-center">{t('Grade', 'ग्रेड')}</th>
                    <th className="py-2.5 px-4 font-semibold text-right">{t('GPA', 'जीपीए')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(result.subjects || []).map((sub, i) => (
                    <tr key={`${sub.subjectName}_${i}`}>
                      <td className="py-2.5 px-4 font-medium text-slate-900">{sub.subjectName}</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">{sub.fullMarks}</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">{sub.passMarks}</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold">{sub.obtainedMarks}</td>
                      <td className="py-2.5 px-4 text-center font-semibold text-[#14532D]">{sub.gradeLetter}</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">{sub.gradePoint.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-slate-200 text-sm">
              <div><p className="text-xs text-slate-500">{t('Total Obtained', 'जम्मा प्राप्ताङ्क')}</p><p className="font-mono font-bold tabular-nums">{result.totalObtained} / {result.totalFull}</p></div>
              <div><p className="text-xs text-slate-500">{t('Percentage', 'प्रतिशत')}</p><p className="font-mono font-bold tabular-nums">{result.percentage.toFixed(2)}%</p></div>
              <div><p className="text-xs text-slate-500">{t('Final Grade', 'अन्तिम ग्रेड')}</p><p className="font-bold text-[#14532D]">{result.overallGrade}</p></div>
              <div><p className="text-xs text-slate-500">{t('Final GPA', 'जीपीए')}</p><p className="font-mono font-bold text-[#14532D] tabular-nums">{result.gpa.toFixed(2)}</p></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
