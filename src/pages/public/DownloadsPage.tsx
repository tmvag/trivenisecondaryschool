import { useEffect, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { listPublicCollection, where } from '../../lib/db';
import { DOWNLOAD_CATEGORIES, DownloadItem } from '../../lib/types';

export function DownloadsPage() {
  const { t } = useApp();
  const [items, setItems] = useState<DownloadItem[]>([]);
  const [category, setCategory] = useState('All');

  useEffect(() => {
    listPublicCollection<DownloadItem>('downloads', [where('published', '==', true)], 100).then((res) =>
      setItems([...res].sort((a, b) => (b.publishDate || '').localeCompare(a.publishDate || ''))),
    );
  }, []);

  const filtered = items.filter((d) => category === 'All' || d.category === category);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900">
            {t('Download Center', 'डाउनलोड केन्द्र')}
          </h1>
          <p className="text-slate-600 mt-2">
            {t('Official forms, syllabi, calendars, exam documents, and annual reports.', 'आधिकारिक फारम, पाठ्यक्रम, तालिका र प्रतिवेदनहरू।')}
          </p>
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm"
        >
          <option value="All">{t('All Categories', 'सबै वर्ग')}</option>
          {DOWNLOAD_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-600">
            {t('No documents published in this category yet. Administrators can upload files in Admin → Downloads.', 'यस वर्गमा हालसम्म कुनै कागजात उपलब्ध छैन।')}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {filtered.map((d) => (
            <div key={d.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-[#14532D] font-medium">
                  {d.category} · {d.fileType.toUpperCase()} · <span className="tabular-nums">{d.publishDate}</span>
                </p>
                <h2 className="text-base font-semibold text-slate-900 mt-0.5">{d.title}</h2>
                {d.description && <p className="text-sm text-slate-600 mt-1">{d.description}</p>}
              </div>
              <a
                href={d.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg hover:bg-[#166534] whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                {t('Download', 'डाउनलोड')}
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
