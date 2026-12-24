import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  MapPin,
  Users,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { countCollection, listPublicCollection, saveDocument, generateId, where } from '../../lib/db';
import { ASSET_CAMPUS, ASSET_LIBRARY } from '../../lib/defaults';
import {
  DownloadItem,
  HomepageSection,
  MediaItem,
  Notice,
  SchoolEvent,
} from '../../lib/types';
import { SafeImage } from '../../components/SafeImage';
import { AnimatedCounter } from '../../components/AnimatedCounter';

export function HomePage() {
  const { settings, homepageSections, slides, programs, t, notify } = useApp();

  const [slideIndex, setSlideIndex] = useState(0);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [events, setEvents] = useState<SchoolEvent[]>([]);
  const [gallery, setGallery] = useState<MediaItem[]>([]);
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [counts, setCounts] = useState<{
    teachers: number | null;
    staff: number | null;
    programs: number;
  }>({ teachers: null, staff: null, programs: programs.length });

  const [contactForm, setContactForm] = useState({
    senderName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      listPublicCollection<Notice>('notices', [where('published', '==', true)], 12),
      listPublicCollection<SchoolEvent>('events', [where('published', '==', true)], 8),
      listPublicCollection<MediaItem>('media', [where('published', '==', true)], 8),
      listPublicCollection<DownloadItem>('downloads', [where('published', '==', true)], 8),
      countCollection('teachers', [where('isPublic', '==', true)]),
      countCollection('staff', [where('isPublic', '==', true)]),
    ]).then(([nts, evs, med, dls, teacherCnt, staffCnt]) => {
      setNotices(
        [...nts]
          .sort((a, b) => (a.pinned !== b.pinned ? (a.pinned ? -1 : 1) : (b.publishDate || '').localeCompare(a.publishDate || '')))
          .slice(0, 6),
      );
      setEvents(
        [...evs]
          .sort((a, b) => (a.dateAd || '').localeCompare(b.dateAd || ''))
          .slice(0, 4),
      );
      setGallery(med.slice(0, 6));
      setDownloads(
        [...dls]
          .sort((a, b) => (b.publishDate || '').localeCompare(a.publishDate || ''))
          .slice(0, 5),
      );
      setCounts({
        teachers: teacherCnt,
        staff: staffCnt,
        programs: programs.length,
      });
    });
  }, [programs.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIndex((idx) => (idx + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.senderName.trim() || !contactForm.subject.trim() || !contactForm.message.trim()) {
      notify(t('Please fill in your name, subject, and message.', 'कृपया नाम, विषय र सन्देश भर्नुहोस्।'), 'error');
      return;
    }
    setSubmitting(true);
    try {
      await saveDocument('messages', generateId('msg'), {
        senderName: contactForm.senderName.trim().slice(0, 120),
        email: contactForm.email.trim().slice(0, 150),
        phone: contactForm.phone.trim().slice(0, 40),
        subject: contactForm.subject.trim().slice(0, 160),
        message: contactForm.message.trim().slice(0, 3000),
        read: false,
        createdAt: new Date().toISOString(),
      });
      setContactForm({ senderName: '', email: '', phone: '', subject: '', message: '' });
      notify(t('Your message has been sent to the school office.', 'तपाईंको सन्देश विद्यालय प्रशासनमा पठाइएको छ।'), 'success');
    } catch {
      notify(t('Unable to send message right now. Please try again later.', 'सन्देश पठाउन सकिएन।'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const orderedSections = [...homepageSections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const bgClass = (style: HomepageSection['backgroundStyle']) => {
    if (style === 'forest') return 'bg-[#14532D] text-white';
    if (style === 'navy') return 'bg-[#0F172A] text-white';
    if (style === 'subtle') return 'bg-[#F0F5F1] text-slate-900 border-y border-slate-200/70';
    return 'bg-white text-slate-900';
  };

  const renderSection = (sec: HomepageSection) => {
    switch (sec.type) {
      case 'hero': {
        const active = slides[slideIndex % Math.max(slides.length, 1)];
        return (
          <section key={sec.id} className="relative bg-[#0A2E1A] overflow-hidden">
            <div className="relative h-[460px] sm:h-[540px] lg:h-[600px] w-full">
              {active && (
                <SafeImage
                  src={active.imageUrl}
                  alt={active.titleEn}
                  className="w-full h-full object-cover"
                  fallbackTitle={settings.nameEn}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A2E1A]/90 via-[#0A2E1A]/45 to-black/20" />

              <div className="absolute inset-0 flex items-end">
                <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pb-12 sm:pb-16">
                  <div className="max-w-3xl">
                    <p className="text-xs sm:text-sm font-medium text-[#FDE047] mb-2">
                      {t(
                        `${settings.schoolType} · School Code ${settings.schoolCode}`,
                        `${settings.schoolType} · विद्यालय कोड ${settings.schoolCode}`,
                      )}
                    </p>
                    <h2 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-semibold text-white leading-[1.08] tracking-tight text-balance">
                      {active ? t(active.titleEn, active.titleNe) : settings.nameEn}
                    </h2>
                    <p className="mt-4 text-base sm:text-lg text-emerald-50/90 max-w-2xl leading-relaxed">
                      {active ? t(active.captionEn, active.captionNe) : settings.addressEn}
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <Link
                        to={active?.ctaLink || '/admissions'}
                        className="btn-lift inline-flex items-center gap-2 px-6 py-3 bg-[#CA8A04] text-white text-sm font-semibold rounded-lg hover:bg-[#A16207] transition-colors"
                      >
                        {active?.ctaLabel || t('Explore Admissions', 'भर्ना जानकारी')}
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        to="/results"
                        className="btn-lift glass-dark inline-flex items-center gap-2 px-6 py-3 text-white border border-white/30 text-sm font-semibold rounded-lg hover:bg-white/25 transition-colors"
                      >
                        {t('Check Published Results', 'प्रकाशित नतिजा हेर्नुहोस्')}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setSlideIndex((i) => (i - 1 + slides.length) % slides.length)}
                    className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/35 text-white hover:bg-black/60 items-center justify-center transition-colors cursor-pointer"
                    aria-label="Previous slide"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIndex((i) => (i + 1) % slides.length)}
                    className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/35 text-white hover:bg-black/60 items-center justify-center transition-colors cursor-pointer"
                    aria-label="Next slide"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-5 right-6 flex items-center gap-2">
                    {slides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSlideIndex(idx)}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === slideIndex % slides.length ? 'w-7 bg-[#EAB308]' : 'w-2 bg-white/50 hover:bg-white'
                        }`}
                        aria-label={`Slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        );
      }

      case 'principal':
        return (
          <section key={sec.id} className={`py-16 sm:py-20 ${bgClass(sec.backgroundStyle)}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-4">
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[3/4] max-w-sm mx-auto">
                  <SafeImage
                    src={settings.principalPhotoUrl}
                    alt={settings.principalName}
                    className="w-full h-full object-cover object-top"
                    fallbackTitle={settings.principalName}
                  />
                </div>
              </div>
              <div className="lg:col-span-8 space-y-5">
                <p className="text-xs font-medium text-[#14532D]">
                  {t("Office of the Principal", 'प्रधानाध्यापकको कार्यालय')}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight text-balance">
                  {t(sec.titleEn, sec.titleNe)}
                </h2>
                <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-prose">
                  {t(settings.principalMessageEn, settings.principalMessageNe)}
                </p>
                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-display text-lg font-semibold text-slate-900">
                      {t(settings.principalName, settings.principalNameNe)}
                    </p>
                    <p className="text-sm text-slate-600">
                      {t('Principal', 'प्रधानाध्यापक')} · {settings.nameEn}
                    </p>
                  </div>
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline"
                  >
                    {t('Read full message', 'पूरा सन्देश पढ्नुहोस्')}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );

      case 'about':
        return (
          <section key={sec.id} className={`py-16 sm:py-20 ${bgClass(sec.backgroundStyle)}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
                <p className="text-xs font-medium text-[#14532D]">
                  {t('Community Secondary School · Est. Katari–4, Udayapur', 'सामुदायिक माध्यमिक विद्यालय')}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
                  {t(sec.titleEn, sec.titleNe)}
                </h2>
                <p className="text-slate-700 leading-relaxed max-w-prose">
                  {t(
                    `Located in Tallo Katari, Katari Municipality–4, Udayapur District, Koshi Province, ${settings.nameEn} (${settings.nameNe}) provides formal education from Nursery through Grade 12 under the affiliation of the National Examinations Board (NEB), Nepal.`,
                    `कोशी प्रदेशको उदयपुर जिल्ला, कटारी नगरपालिका–४, तल्लो कटारीमा अवस्थित ${settings.nameNe} ले नर्सरीदेखि कक्षा १२ सम्म औपचारिक शिक्षा प्रदान गर्दै आएको छ।`,
                  )}
                </p>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-300/70">
                  <div>
                    <dt className="text-xs text-slate-500">{t('School Code', 'विद्यालय कोड')}</dt>
                    <dd className="text-sm font-semibold font-mono tabular-nums mt-0.5">{settings.schoolCode}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">{t('Education Levels', 'शैक्षिक तह')}</dt>
                    <dd className="text-sm font-semibold mt-0.5">{settings.levels}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">{t('School Type', 'विद्यालय प्रकार')}</dt>
                    <dd className="text-sm font-semibold mt-0.5">{settings.schoolType}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">{t('Affiliation', 'सम्बद्धता')}</dt>
                    <dd className="text-sm font-semibold mt-0.5">{settings.affiliation}</dd>
                  </div>
                </dl>
                <div className="pt-2">
                  <Link
                    to={sec.buttonLink || '/about'}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534] transition-colors"
                  >
                    {sec.buttonLabel || t('Read More', 'थप पढ्नुहोस्')}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="rounded-xl overflow-hidden border border-slate-200 h-72 lg:h-full">
                  <SafeImage
                    src={sec.imageUrl || ASSET_CAMPUS}
                    alt={settings.nameEn}
                    className="w-full h-full object-cover"
                    fallbackTitle={settings.nameEn}
                  />
                </div>
              </div>
            </div>
          </section>
        );

      case 'programs':
        return (
          <section key={sec.id} className={`py-16 sm:py-20 ${bgClass(sec.backgroundStyle)}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
                    {t(sec.titleEn, sec.titleNe)}
                  </h2>
                  <p className="text-slate-600 mt-2 max-w-2xl">
                    {t(sec.subtitleEn, sec.subtitleNe)}
                  </p>
                </div>
                <Link
                  to={sec.buttonLink || '/academics'}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0"
                >
                  {sec.buttonLabel || t('Explore Academics', 'सबै कार्यक्रम')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {programs.map((prog, index) => (
                  <div
                    key={prog.id}
                    className="card-3d bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs font-mono text-[#14532D] tabular-nums mb-2">
                        0{index + 1}. {prog.stream || 'School Level'}
                      </p>
                      <h3 className="font-display text-xl font-semibold text-slate-900">
                        {t(prog.nameEn, prog.nameNe)}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">{prog.level}</p>
                      <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                        {t(prog.descriptionEn, prog.descriptionNe)}
                      </p>
                    </div>
                    <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500 truncate pr-2">{prog.affiliation}</span>
                      <Link to="/admissions" className="text-[#14532D] font-semibold whitespace-nowrap hover:underline">
                        {t('Apply', 'भर्ना')}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'whyChoose': {
        const pillars = [
          {
            title: t('NEB-Affiliated Academic Pathway', 'NEB सम्बद्ध शैक्षिक मार्ग'),
            desc: t('Seamless progression from Nursery and Basic Education through SEE and +2 Humanities, Management, and Education.', 'नर्सरीदेखि SEE तथा +२ मानविकी, व्यवस्थापन र शिक्षाशास्त्रसम्मको निरन्तर शिक्षा।'),
          },
          {
            title: t('Community Partnership', 'सामुदायिक सहकार्य'),
            desc: t('Governed as a community secondary school accountable to families, guardians, and Katari Municipality–4.', 'अभिभावक र कटारी नगरपालिका–४ को समुदायप्रति उत्तरदायी सामुदायिक विद्यालय।'),
          },
          {
            title: t('Digital Transparency', 'डिजिटल पारदर्शिता'),
            desc: t('Official notices, admission tracking, downloadable forms, and published examination results available online.', 'सूचना, भर्ना अवस्था, फारम र प्रकाशित नतिजाहरू अनलाइनमार्फत सहज पहुँच।'),
          },
          {
            title: t('Holistic Student Development', 'सर्वाङ्गीण विद्यार्थी विकास'),
            desc: t('Structured academic calendar integrating classroom study with sports, cultural events, and co-curricular learning.', 'खेलकुद, सांस्कृतिक कार्यक्रम र अतिरिक्त क्रियाकलापसहितको शैक्षिक क्यालेन्डर।'),
          },
        ];
        return (
          <section key={sec.id} className={`py-16 sm:py-20 ${bgClass(sec.backgroundStyle)}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="max-w-2xl mb-10">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
                  {t(sec.titleEn, sec.titleNe)}
                </h2>
                <p className="text-slate-600 mt-2">{t(sec.subtitleEn, sec.subtitleNe)}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {pillars.map((item, idx) => (
                  <div key={item.title} className="pt-5 border-t border-slate-300">
                    <p className="text-xs font-mono text-[#14532D] tabular-nums mb-2">0{idx + 1}</p>
                    <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      }

      case 'stats': {
        const stats = [
          {
            label: t('Verified Academic Programs', 'सञ्चालित शैक्षिक कार्यक्रम'),
            value: String(counts.programs),
            icon: BookOpen,
          },
          {
            label: t('Public Teacher Directory', 'प्रकाशित शिक्षक संख्या'),
            value: counts.teachers !== null ? String(counts.teachers) : '—',
            icon: GraduationCap,
          },
          {
            label: t('Public Staff Directory', 'प्रकाशित कर्मचारी संख्या'),
            value: counts.staff !== null ? String(counts.staff) : '—',
            icon: Users,
          },
          {
            label: t('Graduates Recorded', 'उत्तीर्ण विद्यार्थी'),
            value: settings.graduatesCount != null ? String(settings.graduatesCount) : t('Not Set', 'अद्यावधिक बाँकी'),
            icon: FileText,
          },
          {
            label: t('Years of Service', 'सेवा वर्ष'),
            value: settings.yearsOfService != null ? String(settings.yearsOfService) : t('Not Set', 'अद्यावधिक बाँकी'),
            icon: Calendar,
          },
        ];
        return (
          <section key={sec.id} className={`py-14 sm:py-16 ${bgClass(sec.backgroundStyle)}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
                    {t(sec.titleEn, sec.titleNe)}
                  </h2>
                  <p className="text-sm text-emerald-100/80 mt-1">
                    {t(sec.subtitleEn, sec.subtitleNe)}
                  </p>
                </div>
                <p className="text-xs text-emerald-200/80 font-mono">
                  {t('School Code', 'कोड')}: {settings.schoolCode}
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
                {stats.map((st) => (
                  <div key={st.label} className="border-t border-emerald-400/35 pt-4">
                    <p className="font-display text-3xl sm:text-4xl font-semibold tabular-nums text-white">
                      <AnimatedCounter value={st.value} />
                    </p>
                    <p className="text-xs sm:text-sm text-emerald-100/85 mt-1.5">{st.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      }

      case 'notices':
        return (
          <section key={sec.id} className={`py-16 sm:py-20 ${bgClass(sec.backgroundStyle)}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                    {t(sec.titleEn, sec.titleNe)}
                  </h2>
                  <p className="text-slate-600 mt-2">{t(sec.subtitleEn, sec.subtitleNe)}</p>
                </div>
                <Link
                  to="/notices"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0"
                >
                  {t('All Notices', 'सबै सूचना')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {notices.length === 0 ? (
                <div className="border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                  {t('No notices have been published yet. Administrators can publish notices from the Admin Dashboard.', 'हालसम्म कुनै सूचना प्रकाशित भएको छैन।')}
                </div>
              ) : (
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                  {notices.map((n) => (
                    <Link
                      key={n.id}
                      to={`/notices/${n.id}`}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 px-3 -mx-3 rounded-lg transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                          <span className="font-medium text-[#14532D]">{n.category}</span>
                          {n.pinned && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-amber-700">{t('Pinned', 'पिन गरिएको')}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{n.publishDateBs || n.publishDate}</span>
                        </div>
                        <h3 className="text-base font-semibold text-slate-900 truncate">
                          {t(n.titleEn, n.titleNe)}
                        </h3>
                      </div>
                      <span className="text-xs font-medium text-[#14532D] inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                        {n.attachmentUrl ? <Download className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                        {n.attachmentUrl ? t('PDF Attached', 'PDF सहित') : t('View Notice', 'हेर्नुहोस्')}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        );

      case 'events':
        return (
          <section key={sec.id} className={`py-16 sm:py-20 ${bgClass(sec.backgroundStyle)}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                    {t(sec.titleEn, sec.titleNe)}
                  </h2>
                  <p className="text-slate-600 mt-2">{t(sec.subtitleEn, sec.subtitleNe)}</p>
                </div>
                <Link
                  to="/events"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0"
                >
                  {t('View Calendar', 'क्यालेन्डर हेर्नुहोस्')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              {events.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                  {t('No upcoming events published yet. Add events in the Admin Dashboard.', 'हालसम्म कुनै आगामी कार्यक्रम प्रकाशित छैन।')}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                  {events.map((ev) => (
                    <div key={ev.id} className="bg-white border border-slate-200 rounded-xl p-5">
                      <p className="text-xs text-[#14532D] font-medium">{ev.category}</p>
                      <h3 className="text-base font-semibold text-slate-900 mt-1.5">{t(ev.titleEn, ev.titleNe)}</h3>
                      <p className="text-xs text-slate-500 mt-2 tabular-nums">
                        {ev.dateBs ? `${ev.dateBs} BS · ` : ''}{ev.dateAd}
                      </p>
                      {ev.venue && <p className="text-xs text-slate-600 mt-1">{ev.venue}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        );

      case 'gallery':
        return (
          <section key={sec.id} className={`py-16 sm:py-20 ${bgClass(sec.backgroundStyle)}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                    {t(sec.titleEn, sec.titleNe)}
                  </h2>
                  <p className="text-slate-600 mt-2">{t(sec.subtitleEn, sec.subtitleNe)}</p>
                </div>
                <Link
                  to="/gallery"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0"
                >
                  {t('Open Gallery', 'ग्यालेरी हेर्नुहोस्')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {gallery.length > 0 ? (
                  gallery.map((m) => (
                    <div key={m.id} className="card-3d group rounded-xl overflow-hidden border border-slate-200 bg-white">
                      <div className="aspect-[4/3] img-zoom">
                        <SafeImage src={m.url} alt={m.title} className="w-full h-full object-cover" fallbackTitle={m.title} />
                      </div>
                      <div className="p-3.5">
                        <p className="text-sm font-medium text-slate-900 truncate">{m.title}</p>
                        {m.caption && <p className="text-xs text-slate-500 mt-0.5 truncate">{m.caption}</p>}
                      </div>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="card-3d group rounded-xl overflow-hidden border border-slate-200 bg-white">
                      <div className="aspect-[4/3] img-zoom">
                        <SafeImage src={ASSET_CAMPUS} alt="School campus" className="w-full h-full object-cover" />
                      </div>
                      <p className="p-3.5 text-sm font-medium text-slate-900">{t('Campus View', 'विद्यालय परिसर')}</p>
                    </div>
                    <div className="card-3d group rounded-xl overflow-hidden border border-slate-200 bg-white">
                      <div className="aspect-[4/3] img-zoom">
                        <SafeImage src={ASSET_LIBRARY} alt="School library" className="w-full h-full object-cover" />
                      </div>
                      <p className="p-3.5 text-sm font-medium text-slate-900">{t('Reading Room & Library', 'पुस्तकालय कक्ष')}</p>
                    </div>
                    <Link
                      to="/gallery"
                      className="card-lift rounded-xl border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center p-8 text-center hover:border-[#14532D] transition-colors"
                    >
                      <p className="text-sm font-semibold text-slate-800">{t('More Albums & Videos', 'थप फोटो र भिडियो')}</p>
                      <p className="text-xs text-slate-500 mt-1">{t('Upload new photos via Admin Media Library', 'प्रशासन प्यानलबाट अपलोड गर्नुहोस्')}</p>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </section>
        );

      case 'downloads':
        return (
          <section key={sec.id} className={`py-16 sm:py-20 ${bgClass(sec.backgroundStyle)}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                    {t(sec.titleEn, sec.titleNe)}
                  </h2>
                  <p className="text-slate-600 mt-2">{t(sec.subtitleEn, sec.subtitleNe)}</p>
                </div>
                <Link
                  to="/downloads"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0"
                >
                  {t('All Documents', 'सबै कागजात')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              {downloads.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                  {t('No documents uploaded yet. Forms, syllabi, and routines can be uploaded from Admin → Downloads.', 'हालसम्म कुनै कागजात अपलोड भएको छैन।')}
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
                  {downloads.map((d) => (
                    <div key={d.id} className="p-4 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs text-[#14532D] font-medium">{d.category} · {d.fileType.toUpperCase()}</p>
                        <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">{d.title}</p>
                      </div>
                      <a
                        href={d.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-[#14532D] hover:bg-[#F0FDF4] whitespace-nowrap shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {t('Download', 'डाउनलोड')}
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        );

      case 'contact':
        return (
          <section key={sec.id} className={`py-16 sm:py-20 ${bgClass(sec.backgroundStyle)}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5 space-y-5">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                  {t(sec.titleEn, sec.titleNe)}
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  {t(
                    'Reach out to the school administration for admissions, academic inquiries, examination documents, or parent meetings.',
                    'भर्ना, शैक्षिक जानकारी, परीक्षा वा अभिभावक भेटघाटका लागि विद्यालय प्रशासनमा सम्पर्क गर्नुहोस्।',
                  )}
                </p>
                <div className="space-y-3 pt-2 text-sm text-slate-700">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" />
                    <span>{t(settings.addressEn, settings.addressNe)}</span>
                  </div>
                  {settings.phone && <p><span className="font-semibold">{t('Phone', 'फोन')}:</span> {settings.phone}</p>}
                  {settings.email && <p><span className="font-semibold">{t('Email', 'इमेल')}:</span> {settings.email}</p>}
                  <a
                    href={settings.directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#14532D] font-semibold hover:underline"
                  >
                    {t('Open directions in Google Maps', 'गुगल म्यापमा मार्ग हेर्नुहोस्')}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <div className="rounded-xl overflow-hidden border border-slate-200 h-56 bg-slate-100">
                  <iframe
                    title="Triveni Secondary School Location Map"
                    src={settings.mapEmbedUrl}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>

              <div className="lg:col-span-7">
                <form
                  onSubmit={handleContactSubmit}
                  className="bg-[#F8FAF8] border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4"
                >
                  <h3 className="font-display text-xl font-semibold text-slate-900">
                    {t('Send a Message', 'सन्देश पठाउनुहोस्')}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        {t('Full Name', 'पूरा नाम')} *
                      </label>
                      <input
                        type="text"
                        required
                        value={contactForm.senderName}
                        onChange={(e) => setContactForm((f) => ({ ...f, senderName: e.target.value }))}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        {t('Phone Number', 'फोन नम्बर')}
                      </label>
                      <input
                        type="text"
                        value={contactForm.phone}
                        onChange={(e) => setContactForm((f) => ({ ...f, phone: e.target.value }))}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        {t('Email', 'इमेल')}
                      </label>
                      <input
                        type="email"
                        value={contactForm.email}
                        onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        {t('Subject', 'विषय')} *
                      </label>
                      <input
                        type="text"
                        required
                        value={contactForm.subject}
                        onChange={(e) => setContactForm((f) => ({ ...f, subject: e.target.value }))}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      {t('Message', 'सन्देश')} *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={contactForm.message}
                      onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#166534] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting ? t('Sending...', 'पठाउँदै...') : t('Submit Message', 'सन्देश पठाउनुहोस्')}
                  </button>
                </form>
              </div>
            </div>
          </section>
        );

      default:
        return (
          <section key={sec.id} className={`py-14 ${bgClass(sec.backgroundStyle)}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center max-w-3xl">
              <h2 className="font-display text-3xl font-semibold">{t(sec.titleEn, sec.titleNe)}</h2>
              {sec.subtitleEn && <p className="mt-3 text-slate-600">{t(sec.subtitleEn, sec.subtitleNe)}</p>}
              {sec.buttonLabel && sec.buttonLink && (
                <Link
                  to={sec.buttonLink}
                  className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534]"
                >
                  {sec.buttonLabel}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </section>
        );
    }
  };

  return <div>{orderedSections.map(renderSection)}</div>;
}
