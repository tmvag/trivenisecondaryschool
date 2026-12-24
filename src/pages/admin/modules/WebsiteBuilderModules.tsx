import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2, Upload } from 'lucide-react';
import { useApp } from '../../../contexts/AppContext';
import {
  generateId,
  listCollection,
  logActivity,
  orderBy,
  removeDocument,
  sanitizeId,
  saveDocument,
  uploadSchoolFile,
} from '../../../lib/db';
import {
  CmsPage,
  HomepageSection,
  HomepageSectionType,
  NavigationItem,
  SchoolSettings,
  Slide,
} from '../../../lib/types';

export function WebsiteOverviewModule() {
  const { settings, navigation, homepageSections, slides, programs } = useApp();
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Website Overview</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Navigation Items</p>
          <p className="font-display text-2xl font-semibold mt-1 tabular-nums">{navigation.length}</p>
          <Link to="/admin/navigation" className="text-xs font-semibold text-[#14532D] hover:underline mt-2 inline-block">Manage Menu →</Link>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Homepage Sections</p>
          <p className="font-display text-2xl font-semibold mt-1 tabular-nums">{homepageSections.filter((s) => s.visible).length} / {homepageSections.length}</p>
          <Link to="/admin/homepage-builder" className="text-xs font-semibold text-[#14532D] hover:underline mt-2 inline-block">Open Builder →</Link>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Hero Slides</p>
          <p className="font-display text-2xl font-semibold mt-1 tabular-nums">{slides.length}</p>
          <Link to="/admin/sliders" className="text-xs font-semibold text-[#14532D] hover:underline mt-2 inline-block">Edit Slides →</Link>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Verified Programs</p>
          <p className="font-display text-2xl font-semibold mt-1 tabular-nums">{programs.length}</p>
          <Link to="/admin/academics" className="text-xs font-semibold text-[#14532D] hover:underline mt-2 inline-block">Manage Academics →</Link>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2 text-sm">
        <h2 className="font-semibold text-slate-900">Active Brand Identity</h2>
        <p className="text-slate-600">{settings.nameEn} ({settings.nameNe}) · School Code: {settings.schoolCode}</p>
        <p className="text-slate-600">{settings.addressEn}</p>
        <div className="flex items-center gap-4 pt-2">
          <span className="inline-flex items-center gap-1.5 text-xs"><span className="w-4 h-4 rounded border border-slate-200" style={{ background: settings.primaryColor }} /> Primary {settings.primaryColor}</span>
          <span className="inline-flex items-center gap-1.5 text-xs"><span className="w-4 h-4 rounded border border-slate-200" style={{ background: settings.accentColor }} /> Accent {settings.accentColor}</span>
        </div>
      </div>
    </div>
  );
}

export function HomepageBuilderModule() {
  const { homepageSections, refreshPublicData, notify } = useApp();
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [editing, setEditing] = useState<HomepageSection | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    listCollection<HomepageSection>('homepageSections', [orderBy('order', 'asc')], 50)
      .then((res) => setSections(res.length > 0 ? res : [...homepageSections]))
      .catch(() => setSections([...homepageSections]));
  }, [homepageSections]);

  const move = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    const updated = copy.map((s, i) => ({ ...s, order: i + 1 }));
    setSections(updated);
    await Promise.all(updated.map((s) => saveDocument('homepageSections', s.id, s)));
    await logActivity('Homepage Builder', 'REORDER', 'Reordered homepage sections');
    await refreshPublicData();
    notify('Section order saved to Firestore.', 'success');
  };

  const toggleVisible = async (sec: HomepageSection) => {
    const next = { ...sec, visible: !sec.visible };
    await saveDocument('homepageSections', sec.id, next);
    setSections((prev) => prev.map((s) => (s.id === sec.id ? next : s)));
    await logActivity('Homepage Builder', 'TOGGLE_VISIBILITY', `${sec.titleEn} -> ${next.visible ? 'visible' : 'hidden'}`);
    await refreshPublicData();
    notify(`Section ${next.visible ? 'shown' : 'hidden'}.`, 'success');
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    await saveDocument('homepageSections', editing.id, editing);
    setSections((prev) => {
      const exists = prev.some((s) => s.id === editing.id);
      return exists ? prev.map((s) => (s.id === editing.id ? editing : s)) : [...prev, editing];
    });
    await logActivity('Homepage Builder', 'SAVE_SECTION', `Saved section: ${editing.titleEn}`);
    setEditing(null);
    await refreshPublicData();
    notify('Homepage section saved and published.', 'success');
  };

  const removeSec = async (sec: HomepageSection) => {
    if (!confirm(`Delete section "${sec.titleEn}"?`)) return;
    await removeDocument('homepageSections', sec.id);
    setSections((prev) => prev.filter((s) => s.id !== sec.id));
    await logActivity('Homepage Builder', 'DELETE_SECTION', `Deleted ${sec.titleEn}`);
    await refreshPublicData();
    notify('Section deleted.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">Homepage Builder</h1>
          <p className="text-sm text-slate-600">Add, edit, reorder, hide, or show live homepage blocks without coding.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPreviewMode((v) => !v)}
            className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {previewMode ? 'Back to Editor' : 'Preview Layout'}
          </button>
          <button
            type="button"
            onClick={() =>
              setEditing({
                id: generateId('sec'),
                type: 'custom',
                titleEn: 'New Custom Section',
                titleNe: '',
                subtitleEn: '',
                subtitleNe: '',
                buttonLabel: 'Learn More',
                buttonLink: '/about',
                backgroundStyle: 'white',
                order: sections.length + 1,
                visible: true,
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#14532D] text-white rounded-lg text-xs font-semibold hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Section
          </button>
        </div>
      </div>

      {previewMode ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <p className="text-xs font-semibold text-[#14532D]">Live Section Sequence Preview</p>
          {sections.filter((s) => s.visible).map((s, i) => (
            <div key={s.id} className={`rounded-lg p-5 border border-slate-200 ${s.backgroundStyle === 'forest' ? 'bg-[#14532D] text-white' : s.backgroundStyle === 'subtle' ? 'bg-[#F0F5F1]' : 'bg-white'}`}>
              <p className="text-xs opacity-70 font-mono">0{i + 1} · {s.type}</p>
              <p className="font-display text-lg font-semibold mt-0.5">{s.titleEn}</p>
              {s.subtitleEn && <p className="text-xs opacity-80 mt-1">{s.subtitleEn}</p>}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {sections.map((sec, idx) => (
            <div key={sec.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-mono text-[#14532D]">{idx + 1}. {sec.type} · bg: {sec.backgroundStyle}</p>
                <p className={`text-sm font-semibold ${sec.visible ? 'text-slate-900' : 'text-slate-400 line-through'}`}>
                  {sec.titleEn}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button type="button" onClick={() => move(idx, -1)} className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer" title="Move up"><ArrowUp className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => move(idx, 1)} className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer" title="Move down"><ArrowDown className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => toggleVisible(sec)} className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer" title="Toggle visibility">
                  {sec.visible ? <Eye className="w-3.5 h-3.5 text-[#14532D]" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                </button>
                <button type="button" onClick={() => setEditing(sec)} className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer">Edit</button>
                {sec.type === 'custom' && (
                  <button type="button" onClick={() => removeSec(sec)} className="p-2 text-red-600 border border-red-100 rounded-lg hover:bg-red-50 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={saveEdit} className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h2 className="font-display text-xl font-semibold">Edit Homepage Section</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-700">Title (English)</label>
                <input required value={editing.titleEn} onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">Title (Nepali)</label>
                <input value={editing.titleNe} onChange={(e) => setEditing({ ...editing, titleNe: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-nepali" />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700">Subtitle / Description (English)</label>
              <textarea rows={2} value={editing.subtitleEn} onChange={(e) => setEditing({ ...editing, subtitleEn: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-700">Section Type</label>
                <select value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value as HomepageSectionType })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm">
                  {['hero', 'principal', 'about', 'programs', 'whyChoose', 'stats', 'notices', 'events', 'gallery', 'downloads', 'contact', 'custom'].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">Background</label>
                <select value={editing.backgroundStyle} onChange={(e) => setEditing({ ...editing, backgroundStyle: e.target.value as HomepageSection['backgroundStyle'] })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm">
                  <option value="white">White</option>
                  <option value="subtle">Light Green Tint</option>
                  <option value="forest">Deep Forest Green</option>
                  <option value="navy">Dark Navy</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-700">Button Label</label>
                <input value={editing.buttonLabel || ''} onChange={(e) => setEditing({ ...editing, buttonLabel: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">Button Link</label>
                <input value={editing.buttonLink || ''} onChange={(e) => setEditing({ ...editing, buttonLink: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-[#14532D] text-white rounded-lg text-xs font-semibold cursor-pointer">Save & Publish</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function WebsiteSettingsModule({ mode = 'full' }: { mode?: 'full' | 'seo' | 'language' | 'general' }) {
  const { settings, refreshPublicData, notify } = useApp();
  const [form, setForm] = useState<SchoolSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => setForm(settings), [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveDocument('schoolSettings', 'main', form);
      await logActivity('Website Settings', 'UPDATE', `Updated ${mode} school settings`);
      await refreshPublicData();
      notify('Settings saved to Firestore and applied live.', 'success');
    } catch {
      notify('Could not save settings. Check permissions.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (file: File, field: 'logoUrl' | 'principalPhotoUrl') => {
    try {
      const uploaded = await uploadSchoolFile(file, 'public/branding');
      setForm((prev) => ({ ...prev, [field]: uploaded.url }));
      notify('Image uploaded to Firebase Storage. Click Save to apply.', 'success');
    } catch {
      notify('Upload failed. Ensure Storage rules are configured.', 'error');
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-semibold text-slate-900">
          {mode === 'seo' ? 'SEO Management' : mode === 'language' ? 'Language Management' : mode === 'general' ? 'General Settings' : 'Website Settings & Branding'}
        </h1>
        <button type="submit" disabled={saving} className="px-5 py-2.5 bg-[#14532D] text-white text-xs font-semibold rounded-lg hover:bg-[#166534] cursor-pointer">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        {(mode === 'full' || mode === 'general') && (
          <>
            <h2 className="font-semibold text-slate-900">Official School Identity</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="text-xs font-medium text-slate-700">School Name (English)</label><input value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" /></div>
              <div><label className="text-xs font-medium text-slate-700">School Name (Nepali)</label><input value={form.nameNe} onChange={(e) => setForm({ ...form, nameNe: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-nepali" /></div>
              <div><label className="text-xs font-medium text-slate-700">School Code</label><input value={form.schoolCode} onChange={(e) => setForm({ ...form, schoolCode: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono" /></div>
              <div><label className="text-xs font-medium text-slate-700">Established Date (optional)</label><input value={form.establishedDate} onChange={(e) => setForm({ ...form, establishedDate: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" /></div>
              <div><label className="text-xs font-medium text-slate-700">Principal Name</label><input value={form.principalName} onChange={(e) => setForm({ ...form, principalName: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" /></div>
              <div><label className="text-xs font-medium text-slate-700">Official Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Add official school email" className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" /></div>
              <div><label className="text-xs font-medium text-slate-700">Official Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Add official phone number" className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" /></div>
              <div><label className="text-xs font-medium text-slate-700">Affiliation</label><input value={form.affiliation} onChange={(e) => setForm({ ...form, affiliation: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" /></div>
              <div className="md:col-span-2"><label className="text-xs font-medium text-slate-700">Address (English)</label><input value={form.addressEn} onChange={(e) => setForm({ ...form, addressEn: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" /></div>
              <div className="md:col-span-2"><label className="text-xs font-medium text-slate-700">Principal's Message (English)</label><textarea rows={3} value={form.principalMessageEn} onChange={(e) => setForm({ ...form, principalMessageEn: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" /></div>
              <div>
                <label className="text-xs font-medium text-slate-700">Graduates Count (verified)</label>
                <input type="number" value={form.graduatesCount ?? ''} onChange={(e) => setForm({ ...form, graduatesCount: e.target.value === '' ? null : Number(e.target.value) })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">Years of Service (verified)</label>
                <input type="number" value={form.yearsOfService ?? ''} onChange={(e) => setForm({ ...form, yearsOfService: e.target.value === '' ? null : Number(e.target.value) })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 mb-1"><Upload className="w-3.5 h-3.5" />Upload School Logo</label>
                <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleLogoUpload(e.target.files[0], 'logoUrl')} className="text-xs" />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 mb-1"><Upload className="w-3.5 h-3.5" />Upload Principal Photo</label>
                <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleLogoUpload(e.target.files[0], 'principalPhotoUrl')} className="text-xs" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">Primary Color</label>
                <input type="color" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className="block mt-1 h-10 w-24 rounded border border-slate-300" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">Accent Color</label>
                <input type="color" value={form.accentColor} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} className="block mt-1 h-10 w-24 rounded border border-slate-300" />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-slate-700 pt-2">
              <input type="checkbox" checked={form.tickerEnabled} onChange={(e) => setForm({ ...form, tickerEnabled: e.target.checked })} />
              Enable scrolling Notice Ticker on public website
            </label>
          </>
        )}

        {mode === 'language' && (
          <div className="space-y-4">
            <h2 className="font-semibold text-slate-900">Nepali Unicode Content</h2>
            <div><label className="text-xs font-medium text-slate-700">विद्यालयको नाम (Nepali)</label><input value={form.nameNe} onChange={(e) => setForm({ ...form, nameNe: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-nepali" /></div>
            <div><label className="text-xs font-medium text-slate-700">ठेगाना (Nepali)</label><input value={form.addressNe} onChange={(e) => setForm({ ...form, addressNe: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-nepali" /></div>
            <div><label className="text-xs font-medium text-slate-700">प्रधानाध्यापकको नाम (Nepali)</label><input value={form.principalNameNe} onChange={(e) => setForm({ ...form, principalNameNe: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-nepali" /></div>
            <div><label className="text-xs font-medium text-slate-700">प्रधानाध्यापकको सन्देश (Nepali)</label><textarea rows={4} value={form.principalMessageNe} onChange={(e) => setForm({ ...form, principalMessageNe: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-nepali" /></div>
          </div>
        )}

        {mode === 'seo' && (
          <div className="space-y-4">
            <h2 className="font-semibold text-slate-900">Search Engine Optimization</h2>
            <div><label className="text-xs font-medium text-slate-700">Meta Title</label><input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" /></div>
            <div><label className="text-xs font-medium text-slate-700">Meta Description</label><textarea rows={3} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" /></div>
            <p className="text-xs text-slate-500">Sitemap is published at <code>/sitemap.xml</code> and crawler directives at <code>/robots.txt</code> (blocking <code>/admin</code> and <code>/portal</code>).</p>
          </div>
        )}
      </div>
    </form>
  );
}

export function NavigationManagerModule() {
  const { navigation, refreshPublicData, notify } = useApp();
  const [items, setItems] = useState<NavigationItem[]>([]);
  const [form, setForm] = useState({ id: '', labelEn: '', labelNe: '', path: '/' });

  useEffect(() => {
    listCollection<NavigationItem>('navigation', [orderBy('order', 'asc')], 40)
      .then((res) => setItems(res.length > 0 ? res : [...navigation]))
      .catch(() => setItems([...navigation]));
  }, [navigation]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = form.id || sanitizeId(form.labelEn);
    const next: NavigationItem = {
      id,
      labelEn: form.labelEn.trim(),
      labelNe: form.labelNe.trim(),
      path: form.path.trim() || '/',
      order: form.id ? items.find((i) => i.id === form.id)?.order || items.length + 1 : items.length + 1,
      visible: true,
    };
    await saveDocument('navigation', id, next);
    setItems((prev) => {
      const exists = prev.some((i) => i.id === id);
      return exists ? prev.map((i) => (i.id === id ? next : i)) : [...prev, next];
    });
    setForm({ id: '', labelEn: '', labelNe: '', path: '/' });
    await refreshPublicData();
    notify('Navigation item saved.', 'success');
  };

  const toggle = async (item: NavigationItem) => {
    await saveDocument('navigation', item.id, { ...item, visible: !item.visible });
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, visible: !item.visible } : i)));
    await refreshPublicData();
  };

  const del = async (item: NavigationItem) => {
    if (!confirm(`Delete menu item "${item.labelEn}"?`)) return;
    await removeDocument('navigation', item.id);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    await refreshPublicData();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Navigation Manager</h1>
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div><label className="text-xs font-medium text-slate-700">Label (English)</label><input required value={form.labelEn} onChange={(e) => setForm({ ...form, labelEn: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" /></div>
        <div><label className="text-xs font-medium text-slate-700">Label (Nepali)</label><input value={form.labelNe} onChange={(e) => setForm({ ...form, labelNe: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-nepali" /></div>
        <div><label className="text-xs font-medium text-slate-700">Path / Route</label><input required value={form.path} onChange={(e) => setForm({ ...form, path: e.target.value })} className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono" /></div>
        <button type="submit" className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg h-10 cursor-pointer">{form.id ? 'Update Item' : 'Add Menu Item'}</button>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {items.map((item) => (
          <div key={item.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className={`text-sm font-semibold ${item.visible ? 'text-slate-900' : 'text-slate-400 line-through'}`}>{item.labelEn} {item.labelNe ? `· ${item.labelNe}` : ''}</p>
              <p className="text-xs font-mono text-slate-500">{item.path}</p>
            </div>
            <div className="flex gap-1.5">
              <button type="button" onClick={() => toggle(item)} className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs cursor-pointer">{item.visible ? 'Hide' : 'Show'}</button>
              <button type="button" onClick={() => setForm({ id: item.id, labelEn: item.labelEn, labelNe: item.labelNe, path: item.path })} className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs cursor-pointer">Edit</button>
              <button type="button" onClick={() => del(item)} className="px-3 py-1.5 border border-red-100 text-red-600 rounded-lg text-xs cursor-pointer">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SliderManagerModule() {
  const { slides, refreshPublicData, notify } = useApp();
  const [list, setList] = useState<Slide[]>([]);
  const [form, setForm] = useState<Slide>({ id: '', titleEn: '', titleNe: '', captionEn: '', captionNe: '', imageUrl: '', ctaLabel: 'Learn More', ctaLink: '/admissions', order: 1, published: true });

  useEffect(() => {
    listCollection<Slide>('sliders', [orderBy('order', 'asc')], 30)
      .then((res) => setList(res.length > 0 ? res : [...slides]))
      .catch(() => setList([...slides]));
  }, [slides]);

  const handleUpload = async (file: File) => {
    try {
      const res = await uploadSchoolFile(file, 'public/branding');
      setForm((prev) => ({ ...prev, imageUrl: res.url }));
      notify('Slide image uploaded.', 'success');
    } catch {
      notify('Image upload failed.', 'error');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = form.id || generateId('slide');
    await saveDocument('sliders', id, { ...form, id });
    setList((prev) => {
      const next = { ...form, id };
      return prev.some((s) => s.id === id) ? prev.map((s) => (s.id === id ? next : s)) : [...prev, next];
    });
    setForm({ id: '', titleEn: '', titleNe: '', captionEn: '', captionNe: '', imageUrl: '', ctaLabel: 'Learn More', ctaLink: '/admissions', order: list.length + 1, published: true });
    await refreshPublicData();
    notify('Hero slide saved.', 'success');
  };

  const del = async (id: string) => {
    if (!confirm('Delete this slide?')) return;
    await removeDocument('sliders', id);
    setList((prev) => prev.filter((s) => s.id !== id));
    await refreshPublicData();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Hero Slider Manager</h1>
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input required placeholder="Slide Headline (English)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input placeholder="Headline (Nepali)" value={form.titleNe} onChange={(e) => setForm({ ...form, titleNe: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm font-nepali" />
          <input placeholder="Caption (English)" value={form.captionEn} onChange={(e) => setForm({ ...form, captionEn: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input required placeholder="Image URL or upload below" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input placeholder="CTA Button Label" value={form.ctaLabel} onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input placeholder="CTA Link (/admissions)" value={form.ctaLink} onChange={(e) => setForm({ ...form, ctaLink: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} className="text-xs" />
          <button type="submit" className="px-5 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">{form.id ? 'Update Slide' : 'Add Slide'}</button>
        </div>
      </form>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((s) => (
          <div key={s.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <img src={s.imageUrl} alt={s.titleEn} referrerPolicy="no-referrer" className="h-36 w-full object-cover bg-slate-100" />
            <div className="p-4 space-y-2">
              <p className="font-semibold text-sm text-slate-900 truncate">{s.titleEn}</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setForm(s)} className="px-3 py-1.5 border border-slate-200 rounded text-xs cursor-pointer">Edit</button>
                <button type="button" onClick={() => del(s.id)} className="px-3 py-1.5 border border-red-100 text-red-600 rounded text-xs cursor-pointer">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageManagerModule({ defaultCategory = 'general' }: { defaultCategory?: 'about' | 'general' }) {
  const { notify } = useApp();
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [form, setForm] = useState<CmsPage>({
    id: '', slug: '', titleEn: '', titleNe: '', category: defaultCategory,
    contentEn: '', contentNe: '', published: true, order: 1,
  });

  const load = () => listCollection<CmsPage>('pages', [], 60).then(setPages).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = sanitizeId(form.slug || form.titleEn);
    const id = form.id || slug;
    await saveDocument('pages', id, { ...form, id, slug });
    await logActivity('Page Manager', 'SAVE_PAGE', `Saved page: ${form.titleEn} (/${slug})`);
    setForm({ id: '', slug: '', titleEn: '', titleNe: '', category: defaultCategory, contentEn: '', contentNe: '', published: true, order: pages.length + 1 });
    notify('Page saved to Firestore.', 'success');
    load();
  };

  const del = async (p: CmsPage) => {
    if (!confirm(`Delete page "${p.titleEn}"?`)) return;
    await removeDocument('pages', p.id);
    notify('Page deleted.', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">
        {defaultCategory === 'about' ? 'About School Pages Editor' : 'Page Manager (Visual CMS)'}
      </h1>
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input required placeholder="Page Title (English)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input placeholder="URL Slug (e.g. school-history)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as CmsPage['category'] })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
            <option value="about">About School Tab</option>
            <option value="academic">Academic Page</option>
            <option value="general">General Page (/pages/:slug)</option>
          </select>
        </div>
        <textarea required rows={6} placeholder="Page content (paragraphs, details, vision, mission, objectives, reports...)" value={form.contentEn} onChange={(e) => setForm({ ...form, contentEn: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <textarea rows={3} placeholder="Nepali content (optional)" value={form.contentNe} onChange={(e) => setForm({ ...form, contentNe: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-nepali" />
        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-xs font-medium"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />Published</label>
          <button type="submit" className="px-5 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">{form.id ? 'Update Page' : 'Create Page'}</button>
        </div>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {pages.length === 0 ? <p className="p-6 text-sm text-slate-500">No custom pages created yet.</p> : pages.map((p) => (
          <div key={p.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">{p.titleEn}</p>
              <p className="text-xs text-slate-500 font-mono">{p.category} · /pages/{p.slug} · {p.published ? 'Published' : 'Draft'}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setForm(p)} className="px-3 py-1.5 border border-slate-200 rounded text-xs cursor-pointer">Edit</button>
              <button type="button" onClick={() => del(p)} className="px-3 py-1.5 border border-red-100 text-red-600 rounded text-xs cursor-pointer">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
