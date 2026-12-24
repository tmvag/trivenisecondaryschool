import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Bell,
  Globe,
  Lock,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { BrandEmblem } from './BrandEmblem';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { settings, navigation, tickerNotices, lang, setLang, t, user, isStaff } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const visibleNav = navigation.filter((n) => n.visible).sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF8] text-slate-900">
      {/* A. Top Information Bar */}
      <div className="bg-[#0A2E1A] text-emerald-50/90 text-xs no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0 truncate">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
              <MapPin className="w-3.5 h-3.5 text-[#EAB308]" />
              {t('Katari Municipality–4, Udayapur', 'कटारी नगरपालिका–४, उदयपुर')}
            </span>
            {settings.phone && (
              <span className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[#EAB308]" />
                {settings.phone}
              </span>
            )}
            {settings.email && (
              <a
                href={`mailto:${settings.email}`}
                className="hidden md:inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-3.5 h-3.5 text-[#EAB308]" />
                {settings.email}
              </a>
            )}
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ne' : 'en')}
              className="inline-flex items-center gap-1.5 text-emerald-50 hover:text-[#EAB308] transition-colors font-medium whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Switch language"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang === 'en' ? 'नेपाली' : 'English'}
            </button>
            <span className="text-emerald-700" aria-hidden="true">|</span>
            <Link
              to="/portal/student"
              className="hidden sm:inline-flex items-center gap-1 text-emerald-50 hover:text-[#EAB308] transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-3.5 h-3.5" />
              {t('Portals', 'पोर्टल')}
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-[#FDE047] hover:text-white transition-colors font-medium whitespace-nowrap shrink-0"
            >
              {isStaff ? <ShieldCheck className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              {user && isStaff ? t('Dashboard', 'ड्यासबोर्ड') : t('Admin', 'प्रशासन')}
            </Link>
          </div>
        </div>
      </div>

      {/* B. Official School Identity Header */}
      <header className="bg-white border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3.5 min-w-0">
            <BrandEmblem src={settings.logoUrl} alt={settings.nameEn} size="lg" />
            <div className="min-w-0">
              <p className="font-nepali text-sm sm:text-base font-semibold text-[#14532D] leading-tight truncate">
                {settings.nameNe}
              </p>
              <h1 className="font-display text-lg sm:text-2xl font-semibold tracking-tight text-slate-900 leading-tight truncate">
                {settings.nameEn}
              </h1>
              <p className="text-xs text-slate-600 mt-0.5 truncate">
                {t(settings.addressEn, settings.addressNe)}
                <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                <span className="tabular-nums font-mono text-[11px]">Code: {settings.schoolCode}</span>
              </p>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-6 shrink-0">
            <div className="text-right">
              <p className="text-xs font-medium text-slate-500">
                {t('Affiliation', 'सम्बद्धता')}
              </p>
              <p className="text-sm font-semibold text-slate-900 whitespace-nowrap">
                {t('NEB, Nepal · Nursery–12', 'राष्ट्रिय परीक्षा बोर्ड · नर्सरी–१२')}
              </p>
            </div>
            <Link
              to="/admissions"
              className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
            >
              {t('Online Admission', 'अनलाइन भर्ना')}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* C. Sticky Responsive Navigation Bar */}
        <nav className="sticky top-0 z-40 bg-[#14532D] text-white border-t border-emerald-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 hidden lg:flex items-center justify-between h-11">
            <div className="flex items-center gap-5 overflow-x-auto">
              {visibleNav.map((item) => (
                <NavLink
                  key={item.id}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `text-sm font-medium whitespace-nowrap shrink-0 h-11 inline-flex items-center border-b-2 transition-colors ${
                      isActive
                        ? 'border-[#EAB308] text-[#FEF08A]'
                        : 'border-transparent text-emerald-50 hover:text-white hover:border-emerald-300'
                    }`
                  }
                >
                  {t(item.labelEn, item.labelNe)}
                </NavLink>
              ))}
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="lg:hidden bg-[#0F3F22] border-t border-emerald-800 px-4 py-3 space-y-1">
              {visibleNav.map((item) => (
                <Link
                  key={item.id}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3 py-2.5 rounded-md text-sm font-medium ${
                    location.pathname === item.path
                      ? 'bg-[#166534] text-[#FEF08A]'
                      : 'text-emerald-50 hover:bg-[#166534]'
                  }`}
                >
                  {t(item.labelEn, item.labelNe)}
                </Link>
              ))}
              <div className="pt-2 border-t border-emerald-800 flex gap-2">
                <Link
                  to="/portal/student"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-md bg-emerald-900 text-xs font-medium text-white"
                >
                  {t('Student Portal', 'विद्यार्थी पोर्टल')}
                </Link>
                <Link
                  to="/portal/parent"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-md bg-emerald-900 text-xs font-medium text-white"
                >
                  {t('Parent Portal', 'अभिभावक पोर्टल')}
                </Link>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* D. Latest Notice Ticker */}
      {settings.tickerEnabled && tickerNotices.length > 0 && (
        <div className="bg-[#FEF9C3] border-b border-amber-200/80 text-slate-900 no-print">
          <div className="max-w-7xl mx-auto flex items-center h-9 overflow-hidden">
            <div className="bg-[#CA8A04] text-white h-full px-3 sm:px-4 flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0">
              <Bell className="w-3.5 h-3.5" />
              {t('Notices', 'सूचना')}
            </div>
            <div className="flex-1 overflow-hidden relative">
              <div className="animate-notice-marquee">
                {[...tickerNotices, ...tickerNotices].map((notice, idx) => (
                  <Link
                    key={`${notice.id}_${idx}`}
                    to={`/notices/${notice.id}`}
                    className="inline-flex items-center gap-2 px-6 text-xs sm:text-sm font-medium text-slate-900 hover:text-[#14532D] whitespace-nowrap"
                  >
                    <span>{t(notice.titleEn, notice.titleNe)}</span>
                    <span className="text-amber-700/70 tabular-nums text-xs">
                      {notice.publishDateBs || notice.publishDate}
                    </span>
                    <span className="text-amber-500 ml-3" aria-hidden="true">·</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* P. Official Institutional Footer */}
      <footer className="bg-[#0F172A] text-slate-300 mt-16 border-t border-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <BrandEmblem src={settings.logoUrl} alt={settings.nameEn} size="md" />
              <div>
                <p className="font-nepali text-sm font-semibold text-white">{settings.nameNe}</p>
                <p className="font-display text-base font-semibold text-white">{settings.nameEn}</p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              {t(settings.footerNoteEn, settings.footerNoteNe)}
            </p>
            <p className="text-xs text-slate-400 font-mono tabular-nums">
              School Code: {settings.schoolCode} · {settings.affiliation}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">
              {t('Quick Links', 'द्रुत लिङ्कहरू')}
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-white transition-colors">{t('About School', 'हाम्रो बारेमा')}</Link></li>
              <li><Link to="/notices" className="hover:text-white transition-colors">{t('Notices & Announcements', 'सूचना तथा जानकारी')}</Link></li>
              <li><Link to="/admissions" className="hover:text-white transition-colors">{t('Online Admission', 'अनलाइन भर्ना')}</Link></li>
              <li><Link to="/results" className="hover:text-white transition-colors">{t('Examination & Results', 'परीक्षा तथा नतिजा')}</Link></li>
              <li><Link to="/downloads" className="hover:text-white transition-colors">{t('Download Center', 'डाउनलोड केन्द्र')}</Link></li>
              <li><Link to="/events" className="hover:text-white transition-colors">{t('Events & Calendar', 'कार्यक्रम तथा क्यालेन्डर')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">
              {t('Academic Programs & Portals', 'शैक्षिक कार्यक्रम र पोर्टल')}
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/academics" className="hover:text-white transition-colors">{t('Nursery to Grade 10', 'नर्सरी देखि कक्षा १०')}</Link></li>
              <li><Link to="/academics" className="hover:text-white transition-colors">{t('Plant Science (Classes 9–12)', 'बाली विज्ञान (कक्षा ९–१२)')}</Link></li>
              <li><Link to="/academics" className="hover:text-white transition-colors">{t('Pure Science (Classes 11–12)', 'विज्ञान संकाय (कक्षा ११–१२)')}</Link></li>
              <li><Link to="/academics" className="hover:text-white transition-colors">{t('+2 Humanities', '+२ मानविकी')}</Link></li>
              <li><Link to="/academics" className="hover:text-white transition-colors">{t('+2 Management', '+२ व्यवस्थापन')}</Link></li>
              <li><Link to="/academics" className="hover:text-white transition-colors">{t('+2 Education', '+२ शिक्षाशास्त्र')}</Link></li>
              <li><Link to="/portal/student" className="hover:text-white transition-colors">{t('Student Portal', 'विद्यार्थी पोर्टल')}</Link></li>
              <li><Link to="/portal/parent" className="hover:text-white transition-colors">{t('Parent Portal', 'अभिभावक पोर्टल')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">
              {t('Contact Information', 'सम्पर्क विवरण')}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#EAB308] shrink-0 mt-0.5" />
                <span>{t(settings.addressEn, settings.addressNe)}</span>
              </li>
              {settings.phone && (
                <li className="flex items-center gap-2 tabular-nums">
                  <Phone className="w-4 h-4 text-[#EAB308] shrink-0" />
                  <span>{settings.phone}</span>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#EAB308] shrink-0" />
                  <span>{settings.email}</span>
                </li>
              )}
              <li className="pt-2">
                <Link to="/contact" className="text-[#FDE047] hover:underline font-medium">
                  {t('Send an inquiry', 'सन्देश पठाउनुहोस्')} →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
            <p>
              © {new Date().getFullYear()} {settings.nameEn}. {t('All rights reserved.', 'सर्वाधिकार सुरक्षित।')}
            </p>
            <div className="flex items-center gap-4">
              <Link to="/pages/privacy-policy" className="hover:text-white transition-colors">
                {t('Privacy Policy', 'गोपनीयता नीति')}
              </Link>
              <Link to="/admin" className="hover:text-white transition-colors">
                {t('Staff Admin', 'कर्मचारी प्रशासन')}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
