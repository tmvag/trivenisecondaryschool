import React, { useState } from 'react';
import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { generateId, saveDocument } from '../../lib/db';

export function ContactPage() {
  const { settings, t, notify } = useApp();
  const [form, setForm] = useState({ senderName: '', email: '', phone: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await saveDocument('messages', generateId('msg'), {
        senderName: form.senderName.trim().slice(0, 120),
        email: form.email.trim().slice(0, 150),
        phone: form.phone.trim().slice(0, 40),
        subject: form.subject.trim().slice(0, 160),
        message: form.message.trim().slice(0, 3000),
        read: false,
        createdAt: new Date().toISOString(),
      });
      setForm({ senderName: '', email: '', phone: '', subject: '', message: '' });
      notify(t('Message sent to the school administration.', 'तपाईंको सन्देश पठाइएको छ।'), 'success');
    } catch {
      notify(t('Could not send message. Please try again.', 'सन्देश पठाउन सकिएन।'), 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900">
          {t('Contact Us', 'सम्पर्क गर्नुहोस्')}
        </h1>
        <p className="text-slate-600 mt-2">
          {t(settings.addressEn, settings.addressNe)} · School Code: {settings.schoolCode}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-sm">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {t('School Office Details', 'विद्यालय कार्यालय विवरण')}
            </h2>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#14532D] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-slate-900">{t('Address', 'ठेगाना')}</p>
                <p className="text-slate-600">{t(settings.addressEn, settings.addressNe)}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#14532D] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-slate-900">{t('Telephone', 'फोन')}</p>
                <p className="text-slate-600">{settings.phone || t('Not configured yet — update in Admin Settings', 'प्रशासन प्यानलबाट अद्यावधिक गर्नुहोस्')}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#14532D] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-slate-900">{t('Email', 'इमेल')}</p>
                <p className="text-slate-600">{settings.email || t('Not configured yet — update in Admin Settings', 'प्रशासन प्यानलबाट अद्यावधिक गर्नुहोस्')}</p>
              </div>
            </div>
            <a
              href={settings.directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#14532D] font-semibold hover:underline"
            >
              {t('Get Directions', 'मार्ग हेर्नुहोस्')}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="rounded-xl overflow-hidden border border-slate-200 h-72 bg-slate-100">
            <iframe
              title="Triveni Secondary School Map"
              src={settings.mapEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {t('Send an Inquiry', 'सोधपुछ सन्देश')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">{t('Name', 'नाम')} *</label>
                <input type="text" required value={form.senderName} onChange={(e) => setForm({ ...form, senderName: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">{t('Phone', 'फोन')}</label>
                <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">{t('Email', 'इमेल')}</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">{t('Subject', 'विषय')} *</label>
                <input type="text" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{t('Message', 'सन्देश')} *</label>
              <textarea rows={6} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="px-7 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#166534] disabled:opacity-60 cursor-pointer"
            >
              {sending ? t('Sending...', 'पठाउँदै...') : t('Send Message', 'सन्देश पठाउनुहोस्')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
