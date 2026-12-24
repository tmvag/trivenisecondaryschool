import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Printer, Search } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { getDocument, listPublicCollection, where } from '../../lib/db';
import { NOTICE_CATEGORIES, Notice } from '../../lib/types';
import { BrandEmblem } from '../../components/BrandEmblem';

export function NoticesPage() {
  const { t } = useApp();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    listPublicCollection<Notice>('notices', [where('published', '==', true)], 100)
      .then((res) => {
        setNotices(
          [...res].sort((a, b) =>
            a.pinned !== b.pinned
              ? a.pinned
                ? -1
                : 1
              : (b.publishDate || '').localeCompare(a.publishDate || ''),
          ),
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = notices.filter((n) => {
    const matchCat = category === 'All' || n.category === category;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      n.titleEn.toLowerCase().includes(q) ||
      (n.titleNe || '').toLowerCase().includes(q) ||
      (n.body || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900">
          {t('Notices & Announcements', 'सूचना तथा जानकारी')}
        </h1>
        <p className="text-slate-600 mt-2">
          {t('Official published notices from Triveni Secondary School administration.', 'विद्यालय प्रशासनबाट प्रकाशित आधिकारिक सूचनाहरू।')}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('Search notices by title or keyword...', 'सूचना खोज्नुहोस्...')}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
        >
          <option value="All">{t('All Categories', 'सबै वर्ग')}</option>
          {NOTICE_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
          {t('No published notices match your filter.', 'कुनै सूचना फेला परेन।')}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {filtered.map((n) => (
            <Link
              key={n.id}
              to={`/notices/${n.id}`}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                  <span className="font-medium text-[#14532D]">{n.category}</span>
                  {n.pinned && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-amber-700">{t('Pinned', 'पिन गरिएको')}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{n.publishDateBs ? `${n.publishDateBs} BS` : n.publishDate}</span>
                </div>
                <h2 className="text-base sm:text-lg font-semibold text-slate-900">
                  {t(n.titleEn, n.titleNe)}
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#14532D] whitespace-nowrap shrink-0">
                {n.attachmentUrl ? t('View & Download PDF', 'PDF हेर्नुहोस्') : t('Read Notice', 'पढ्नुहोस्')} →
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function NoticeDetailPage() {
  const { id } = useParams();
  const { settings, t } = useApp();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getDocument<Notice>('notices', id)
      .then((docItem) => {
        if (docItem && docItem.published) setNotice(docItem);
        else setNotice(null);
      })
      .catch(() => setNotice(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-sm text-slate-500">Loading notice...</div>;
  }

  if (!notice) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-3">
        <h1 className="font-display text-2xl font-semibold text-slate-900">{t('Notice Not Found', 'सूचना फेला परेन')}</h1>
        <Link to="/notices" className="text-sm font-semibold text-[#14532D] hover:underline">
          ← {t('Back to Notices', 'सूचना सूचीमा फर्कनुहोस्')}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="flex items-center justify-between gap-4 no-print">
        <Link to="/notices" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#14532D]">
          <ArrowLeft className="w-4 h-4" />
          {t('All Notices', 'सबै सूचना')}
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          {t('Print Official Notice', 'प्रिन्ट गर्नुहोस्')}
        </button>
      </div>

      <article className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-6">
        {/* Official School Letterhead */}
        <div className="flex items-center gap-4 border-b-2 border-[#14532D] pb-5">
          <BrandEmblem src={settings.logoUrl} alt={settings.nameEn} size="lg" />
          <div>
            <p className="font-nepali text-base font-bold text-[#14532D]">{settings.nameNe}</p>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-900">{settings.nameEn}</h2>
            <p className="text-xs text-slate-600">{settings.addressEn} · Code: {settings.schoolCode}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span className="font-semibold text-[#14532D]">{notice.category}</span>
          <span className="tabular-nums">
            {t('Published', 'प्रकाशित मिति')}: {notice.publishDateBs ? `${notice.publishDateBs} BS · ` : ''}{notice.publishDate}
          </span>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
          {t(notice.titleEn, notice.titleNe)}
        </h1>

        {notice.imageUrl && (
          <img
            src={notice.imageUrl}
            alt={notice.titleEn}
            referrerPolicy="no-referrer"
            className="w-full rounded-lg border border-slate-200"
          />
        )}

        <div className="whitespace-pre-line text-slate-800 leading-relaxed text-[15px]">
          {notice.body}
        </div>

        {notice.attachmentUrl && (
          <div className="pt-4 border-t border-slate-200 no-print">
            <a
              href={notice.attachmentUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#166534]"
            >
              <Download className="w-4 h-4" />
              {notice.attachmentName || t('Download Attached Document', 'संलग्न कागजात डाउनलोड गर्नुहोस्')}
            </a>
          </div>
        )}
      </article>
    </div>
  );
}
