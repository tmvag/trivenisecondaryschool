import React, { useState } from 'react';
import { CheckCircle2, Search, Upload } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { adToBs, todayAd } from '../../lib/bsCalendar';
import { generateId, getDocument, saveDocument, uploadSchoolFile } from '../../lib/db';
import { FACULTY_OPTIONS } from '../../lib/defaults';
import { AdmissionApplication } from '../../lib/types';

const GRADES = [
  'Nursery', 'LKG', 'UKG',
  'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5',
  'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10',
  'Grade 11', 'Grade 12',
];

export function AdmissionsPage() {
  const { settings, t, notify } = useApp();
  const [tab, setTab] = useState<'apply' | 'track'>('apply');
  const [submitting, setSubmitting] = useState(false);
  const [submittedAppNo, setSubmittedAppNo] = useState<string | null>(null);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const [form, setForm] = useState({
    applicantName: '',
    nameNe: '',
    gender: 'Male' as 'Male' | 'Female' | 'Other',
    dobAd: '',
    applyingGrade: 'Grade 11',
    stream: 'Management',
    previousSchool: '',
    previousGpa: '',
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    address: 'Katari Municipality–4, Udayapur',
  });

  const [trackInput, setTrackInput] = useState('');
  const [trackResult, setTrackResult] = useState<Pick<AdmissionApplication, 'applicationNo' | 'applicantName' | 'applyingGrade' | 'stream' | 'status' | 'remarks'> | null>(null);
  const [trackSearched, setTrackSearched] = useState(false);

  const availableFaculties = FACULTY_OPTIONS.filter((f) =>
    f.allowedClasses.includes(form.applyingGrade),
  );
  const isFacultyEligible = ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'].includes(form.applyingGrade);
  const isPlusTwo = isFacultyEligible;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.applicantName.trim() || !form.guardianName.trim() || !form.guardianPhone.trim()) {
      notify(t('Please complete all required fields.', 'कृपया आवश्यक विवरण भर्नुहोस्।'), 'error');
      return;
    }
    setSubmitting(true);
    try {
      const appNo = `TSS-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
      let photoUrl = '';
      let documentUrl = '';

      if (photoFile) {
        const res = await uploadSchoolFile(photoFile, `admissions/${appNo}`);
        photoUrl = res.url;
      }
      if (docFile) {
        const res = await uploadSchoolFile(docFile, `admissions/${appNo}`);
        documentUrl = res.url;
      }

      const now = new Date().toISOString();
      const payload: AdmissionApplication = {
        id: generateId('adm'),
        applicationNo: appNo,
        applicantName: form.applicantName.trim(),
        nameNe: form.nameNe.trim(),
        gender: form.gender,
        dobAd: form.dobAd,
        dobBs: adToBs(form.dobAd),
        applyingGrade: form.applyingGrade,
        stream: isPlusTwo ? form.stream : '',
        previousSchool: form.previousSchool.trim(),
        previousGpa: form.previousGpa.trim(),
        guardianName: form.guardianName.trim(),
        guardianPhone: form.guardianPhone.trim(),
        guardianEmail: form.guardianEmail.trim(),
        address: form.address.trim(),
        photoUrl,
        documentUrl,
        status: 'Submitted',
        createdAt: now,
      };

      await saveDocument('admissions', payload.id, payload, false);
      await saveDocument(
        'admissionStatus',
        appNo,
        {
          applicationNo: appNo,
          applicantName: payload.applicantName,
          applyingGrade: payload.applyingGrade,
          stream: payload.stream || '',
          status: 'Submitted',
          remarks: '',
          updatedAt: now,
        },
        false,
      );

      setSubmittedAppNo(appNo);
      notify(t(`Application submitted: ${appNo}`, `आवेदन दर्ता भयो: ${appNo}`), 'success');
    } catch (err) {
      console.error(err);
      notify(t('Could not submit admission application. Please try again.', 'भर्ना आवेदन दर्ता गर्न सकिएन।'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = trackInput.trim().toUpperCase();
    if (!cleaned) return;
    setTrackSearched(true);
    try {
      const res = await getDocument<AdmissionApplication>('admissionStatus', cleaned);
      setTrackResult(res);
    } catch {
      setTrackResult(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#14532D]">{settings.nameEn} · {todayAd()}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 mt-1">
            {t('Online Admission Portal', 'अनलाइन भर्ना पोर्टल')}
          </h1>
          <p className="text-slate-600 mt-2">
            {t('Apply for Nursery to Grade 12 including +2 Humanities, Management, and Education.', 'नर्सरीदेखि कक्षा १२ सम्म अनलाइन भर्ना आवेदन।')}
          </p>
        </div>

        <div className="inline-flex bg-slate-100 p-1 rounded-lg border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => setTab('apply')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md cursor-pointer ${
              tab === 'apply' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            {t('New Application', 'नयाँ आवेदन')}
          </button>
          <button
            type="button"
            onClick={() => setTab('track')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md cursor-pointer ${
              tab === 'track' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            {t('Track Status', 'अवस्था हेर्नुहोस्')}
          </button>
        </div>
      </div>

      {tab === 'track' ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            {t('Track Application Status', 'आवेदन अवस्था जाँच गर्नुहोस्')}
          </h2>
          <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={trackInput}
              onChange={(e) => setTrackInput(e.target.value)}
              placeholder="e.g. TSS-2026-12345"
              className="flex-1 px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#14532D]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#166534] cursor-pointer"
            >
              <Search className="w-4 h-4" />
              {t('Check Status', 'खोज्नुहोस्')}
            </button>
          </form>

          {trackSearched && (
            trackResult ? (
              <div className="border border-slate-200 rounded-lg p-5 bg-[#F8FAF8] space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="font-mono font-semibold text-slate-900">{trackResult.applicationNo}</span>
                  <span className="font-semibold text-[#14532D]">{trackResult.status}</span>
                </div>
                <p><span className="text-slate-500">{t('Applicant', 'आवेदक')}:</span> {trackResult.applicantName}</p>
                <p><span className="text-slate-500">{t('Grade / Stream', 'कक्षा / संकाय')}:</span> {trackResult.applyingGrade} {trackResult.stream ? `(${trackResult.stream})` : ''}</p>
                {trackResult.remarks && <p><span className="text-slate-500">{t('Remarks', 'कैफियत')}:</span> {trackResult.remarks}</p>}
              </div>
            ) : (
              <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-4">
                {t('No application found with that application number. Please verify and try again.', 'उक्त आवेदन नम्बर फेला परेन।')}
              </p>
            )
          )}
        </div>
      ) : submittedAppNo ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-[#14532D] mx-auto" />
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            {t('Admission Application Submitted', 'भर्ना आवेदन सफलतापूर्वक दर्ता भयो')}
          </h2>
          <p className="text-sm text-slate-600">
            {t('Save your official application number to track review status:', 'आफ्नो आवेदन अवस्था जाँच गर्न यो नम्बर सुरक्षित राख्नुहोस्:')}
          </p>
          <p className="font-mono text-2xl font-bold text-[#14532D] tracking-wide">{submittedAppNo}</p>
          <div className="pt-4 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setTrackInput(submittedAppNo);
                setTab('track');
                setSubmittedAppNo(null);
              }}
              className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg cursor-pointer"
            >
              {t('Track This Application', 'अवस्था जाँच गर्नुहोस्')}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2 border-b border-slate-100 pb-2">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                1. {t('Student Information', 'विद्यार्थीको विवरण')}
              </h2>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{t('Full Name (English)', 'पूरा नाम (अंग्रेजी)')} *</label>
              <input type="text" required value={form.applicantName} onChange={(e) => setForm({ ...form, applicantName: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{t('Full Name (Nepali)', 'पूरा नाम (नेपाली)')}</label>
              <input type="text" value={form.nameNe} onChange={(e) => setForm({ ...form, nameNe: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm font-nepali" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{t('Gender', 'लिङ्ग')} *</label>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as 'Male' | 'Female' | 'Other' })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t('Date of Birth (AD)', 'जन्म मिति (AD)')} {form.dobAd && adToBs(form.dobAd) ? `· ${adToBs(form.dobAd)} BS` : ''}
              </label>
              <input type="date" value={form.dobAd} onChange={(e) => setForm({ ...form, dobAd: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{t('Applying Grade', 'भर्ना हुने कक्षा')} *</label>
              <select value={form.applyingGrade} onChange={(e) => setForm({ ...form, applyingGrade: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm">
                {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            {isPlusTwo && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">{t('Faculty / Academic Stream', 'संकाय')} *</label>
                <select value={form.stream} onChange={(e) => setForm({ ...form, stream: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm">
                  {availableFaculties.map((f) => (
                    <option key={f.id} value={f.name}>{f.name} ({f.nameNe})</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{t('Previous School', 'अघिल्लो विद्यालय')}</label>
              <input type="text" value={form.previousSchool} onChange={(e) => setForm({ ...form, previousSchool: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{t('Previous GPA / Percentage', 'अघिल्लो GPA / प्रतिशत')}</label>
              <input type="text" value={form.previousGpa} onChange={(e) => setForm({ ...form, previousGpa: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>

            <div className="md:col-span-2 border-b border-slate-100 pb-2 pt-3">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                2. {t('Guardian & Address', 'अभिभावक तथा ठेगाना')}
              </h2>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{t('Parent / Guardian Name', 'अभिभावकको नाम')} *</label>
              <input type="text" required value={form.guardianName} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{t('Guardian Phone', 'सम्पर्क नम्बर')} *</label>
              <input type="text" required value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{t('Guardian Email', 'इमेल')}</label>
              <input type="email" value={form.guardianEmail} onChange={(e) => setForm({ ...form, guardianEmail: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{t('Address (Municipality, Ward, District)', 'ठेगाना')} *</label>
              <input type="text" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>

            <div className="md:col-span-2 border-b border-slate-100 pb-2 pt-3">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                3. {t('Supporting Uploads (Optional)', 'कागजात अपलोड')}
              </h2>
            </div>
            <div>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 mb-1">
                <Upload className="w-3.5 h-3.5" />
                {t('Applicant Photo (JPG/PNG)', 'फोटो')}
              </label>
              <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} className="w-full text-xs text-slate-600" />
            </div>
            <div>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 mb-1">
                <Upload className="w-3.5 h-3.5" />
                {t('Transcript / Certificate (PDF/Image)', 'प्रमाणपत्र / लब्धाङ्कपत्र')}
              </label>
              <input type="file" accept="application/pdf,image/*" onChange={(e) => setDocFile(e.target.files?.[0] || null)} className="w-full text-xs text-slate-600" />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-8 py-3 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#166534] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? t('Submitting...', 'दर्ता हुँदैछ...') : t('Submit Admission Application', 'भर्ना आवेदन पेश गर्नुहोस्')}
          </button>
        </form>
      )}
    </div>
  );
}
