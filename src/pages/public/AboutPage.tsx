import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { FileText, Download } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { listPublicCollection, where } from '../../lib/db';
import { CmsPage, SmcMember } from '../../lib/types';
import { SafeImage } from '../../components/SafeImage';

export function AboutPage() {
  const { settings, t } = useApp();
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [smc, setSmc] = useState<SmcMember[]>([]);
  const [activeTab, setActiveTab] = useState<string>('overview');

  useEffect(() => {
    Promise.all([
      listPublicCollection<CmsPage>('pages', [where('published', '==', true)], 30),
      listPublicCollection<SmcMember>('smc', [where('isPublic', '==', true)], 30),
    ]).then(([pgs, members]) => {
      setPages(pgs.filter((p) => p.category === 'about').sort((a, b) => a.order - b.order));
      setSmc(members.sort((a, b) => a.order - b.order));
    });
  }, []);

  const tabs = [
    { id: 'overview', label: t('Introduction', 'परिचय') },
    { id: 'principal', label: t("Principal's Message", 'प्रधानाध्यापकको सन्देश') },
    { id: 'smc', label: t('School Management Committee', 'विद्यालय व्यवस्थापन समिति') },
    ...pages.map((p) => ({ id: p.slug, label: t(p.titleEn, p.titleNe) })),
  ];

  const activeCmsPage = pages.find((p) => p.slug === activeTab);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="border-b border-slate-200 pb-6 mb-8">
        <p className="text-xs font-medium text-[#14532D]">{settings.nameNe}</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 mt-1">
          {t('About Our School', 'हाम्रो विद्यालयको बारेमा')}
        </h1>
        <p className="text-slate-600 mt-2 max-w-2xl">
          {t(settings.addressEn, settings.addressNe)} · {settings.affiliation}
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-8 border-b border-slate-200 pb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#14532D] text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              {t('Official Institutional Profile', 'आधिकारिक विद्यालय परिचय')}
            </h2>
            <p className="text-slate-700 leading-relaxed">
              {t(
                `${settings.nameEn} (${settings.nameNe}) is a ${settings.schoolType} located in ${settings.addressEn}. The school delivers education from ${settings.levels} and is affiliated with ${settings.affiliation}.`,
                `${settings.nameNe} (${settings.nameEn}) ${settings.addressNe} मा अवस्थित सामुदायिक माध्यमिक विद्यालय हो। यस विद्यालयमा नर्सरीदेखि कक्षा १२ सम्म पठनपाठन हुन्छ।`,
              )}
            </p>
            <p className="text-sm text-slate-500">
              {t(
                'School history, vision, mission, objectives, infrastructure, facilities, achievements, and annual reports can be added and edited directly by administrators via Admin → Page Manager or About School.',
                'विद्यालयको इतिहास, दृष्टिकोण, लक्ष्य, पूर्वाधार तथा वार्षिक प्रतिवेदनहरू प्रशासन प्यानलबाट अद्यावधिक गर्न सकिन्छ।',
              )}
            </p>
          </div>
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">{t('Key Facts', 'मुख्य विवरण')}</h3>
            <dl className="divide-y divide-slate-100 text-sm">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500">{t('School Code', 'कोड')}</dt>
                <dd className="font-mono font-semibold tabular-nums">{settings.schoolCode}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500">{t('Type', 'प्रकार')}</dt>
                <dd className="font-medium text-right">{settings.schoolType}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500">{t('Levels', 'तह')}</dt>
                <dd className="font-medium text-right">{settings.levels}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500">{t('Principal', 'प्रधानाध्यापक')}</dt>
                <dd className="font-medium text-right">{settings.principalName}</dd>
              </div>
              {settings.establishedDate && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500">{t('Established', 'स्थापना')}</dt>
                  <dd className="font-medium text-right">{settings.establishedDate}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      )}

      {activeTab === 'principal' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-4">
            <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[3/4]">
              <SafeImage src={settings.principalPhotoUrl} alt={settings.principalName} className="w-full h-full object-cover object-top" />
            </div>
          </div>
          <div className="md:col-span-8 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              {t(settings.principalName, settings.principalNameNe)}
            </h2>
            <p className="text-sm text-[#14532D] font-medium">{t('Principal', 'प्रधानाध्यापक')}</p>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {t(settings.principalMessageEn, settings.principalMessageNe)}
            </p>
          </div>
        </div>
      )}

      {activeTab === 'smc' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-slate-900 mb-6">
            {t('School Management Committee (SMC)', 'विद्यालय व्यवस्थापन समिति')}
          </h2>
          {smc.length === 0 ? (
            <p className="text-sm text-slate-500">
              {t('Committee members have not been published yet. Administrators can add SMC records in Admin → School Management Committee.', 'विद्यालय व्यवस्थापन समितिका सदस्यहरूको विवरण प्रकाशित गरिएको छैन।')}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {smc.map((m) => (
                <div key={m.id} className="border border-slate-200 rounded-xl p-5 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 border border-slate-200">
                    <SafeImage src={m.photoUrl} alt={m.fullName} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{m.fullName}</p>
                    <p className="text-sm text-[#14532D]">{t(m.position, m.positionNe)}</p>
                    {m.tenure && <p className="text-xs text-slate-500 mt-0.5">{m.tenure}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeCmsPage && (
        <article className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
            {t(activeCmsPage.titleEn, activeCmsPage.titleNe)}
          </h2>
          {activeCmsPage.imageUrl && (
            <div className="rounded-xl overflow-hidden max-h-[420px]">
              <SafeImage src={activeCmsPage.imageUrl} alt={activeCmsPage.titleEn} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="prose prose-slate max-w-prose whitespace-pre-line text-slate-700 leading-relaxed">
            {t(activeCmsPage.contentEn, activeCmsPage.contentNe)}
          </div>
          {activeCmsPage.attachmentUrl && (
            <a
              href={activeCmsPage.attachmentUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-[#14532D] hover:bg-[#F0FDF4]"
            >
              <Download className="w-4 h-4" />
              {activeCmsPage.attachmentName || t('Download Attachment', 'कागजात डाउनलोड गर्नुहोस्')}
            </a>
          )}
        </article>
      )}
    </div>
  );
}

export function DynamicCmsPage() {
  const { slug } = useParams();
  const { t } = useApp();
  const [page, setPage] = useState<CmsPage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    listPublicCollection<CmsPage>('pages', [where('slug', '==', slug || ''), where('published', '==', true)], 5)
      .then((res) => setPage(res[0] || null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-sm text-slate-500">Loading page...</div>;
  }

  if (!page) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <h1 className="font-display text-2xl font-semibold text-slate-900">
          {slug === 'privacy-policy' ? t('Privacy Policy', 'गोपनीयता नीति') : t('Page Not Found', 'पृष्ठ फेला परेन')}
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-xl mx-auto">
          {slug === 'privacy-policy'
            ? t(
                'Triveni Secondary School protects all student, guardian, and staff records using role-based access control and restricted cloud storage. Only explicitly published notices, directories, and examination results are accessible publicly.',
                'त्रिवेणी माध्यमिक विद्यालयले विद्यार्थी, अभिभावक र कर्मचारीहरूको गोप्य विवरण सुरक्षित रूपमा संरक्षण गर्दछ।',
              )
            : t('This page has not been published yet. Administrators can create it in Admin → Page Manager.', 'यो पृष्ठ हालसम्म प्रकाशित भएको छैन।')}
        </p>
      </div>
    );
  }

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900">
        {t(page.titleEn, page.titleNe)}
      </h1>
      {page.imageUrl && (
        <div className="rounded-xl overflow-hidden border border-slate-200 max-h-[420px]">
          <SafeImage src={page.imageUrl} alt={page.titleEn} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 whitespace-pre-line text-slate-700 leading-relaxed">
        {t(page.contentEn, page.contentNe)}
      </div>
      {page.attachmentUrl && (
        <a
          href={page.attachmentUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#14532D] text-white rounded-lg text-sm font-medium"
        >
          <Download className="w-4 h-4" />
          {page.attachmentName || t('Download Attachment', 'डाउनलोड')}
        </a>
      )}
    </article>
  );
}
