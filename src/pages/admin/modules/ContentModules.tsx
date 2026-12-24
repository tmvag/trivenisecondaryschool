import React, { useEffect, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { useApp } from '../../../contexts/AppContext';
import { adToBs, todayAd } from '../../../lib/bsCalendar';
import {
  generateId,
  listCollection,
  logActivity,
  patchDocument,
  removeDocument,
  saveDocument,
  uploadSchoolFile,
} from '../../../lib/db';
import {
  ContactMessage,
  DOWNLOAD_CATEGORIES,
  DownloadItem,
  MediaItem,
  NOTICE_CATEGORIES,
  Notice,
  SchoolEvent,
  SmcMember,
} from '../../../lib/types';

export function NoticeManagerModule() {
  const { refreshPublicData, notify } = useApp();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [form, setForm] = useState<Notice>({
    id: '', titleEn: '', titleNe: '', category: 'General Notices', body: '',
    attachmentUrl: '', attachmentName: '', publishDate: todayAd(), publishDateBs: adToBs(todayAd()),
    pinned: false, showInTicker: true, published: true,
  });

  const load = () => listCollection<Notice>('notices', [], 100).then((r) => setNotices([...r].sort((a, b) => (b.publishDate || '').localeCompare(a.publishDate || '')))).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleFile = async (file: File) => {
    try {
      const up = await uploadSchoolFile(file, 'public/notices');
      setForm((prev) => ({ ...prev, attachmentUrl: up.url, attachmentName: up.name }));
      notify('Attachment uploaded to Firebase Storage.', 'success');
    } catch {
      notify('Upload failed.', 'error');
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = form.id || generateId('notice');
    await saveDocument('notices', id, { ...form, id, publishDateBs: adToBs(form.publishDate) || form.publishDateBs });
    await logActivity('Notices', 'SAVE', `Saved notice: ${form.titleEn}`);
    setForm({ id: '', titleEn: '', titleNe: '', category: 'General Notices', body: '', attachmentUrl: '', attachmentName: '', publishDate: todayAd(), publishDateBs: adToBs(todayAd()), pinned: false, showInTicker: true, published: true });
    await refreshPublicData();
    notify('Notice published/saved.', 'success');
    load();
  };

  const del = async (n: Notice) => {
    if (!confirm(`Delete notice "${n.titleEn}"?`)) return;
    await removeDocument('notices', n.id);
    await refreshPublicData();
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Notice Manager</h1>
      <form onSubmit={save} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input required placeholder="Notice Title (English)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input placeholder="Title (Nepali)" value={form.titleNe} onChange={(e) => setForm({ ...form, titleNe: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm font-nepali" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
            {NOTICE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="date" value={form.publishDate} onChange={(e) => setForm({ ...form, publishDate: e.target.value, publishDateBs: adToBs(e.target.value) })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        </div>
        <textarea rows={4} placeholder="Full notice text..." value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />Published</label>
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={form.pinned} onChange={(e) => setForm({ ...form, pinned: e.target.checked })} />Pin to top</label>
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={form.showInTicker} onChange={(e) => setForm({ ...form, showInTicker: e.target.checked })} />Show in ticker</label>
            <label className="inline-flex items-center gap-1.5 text-[#14532D] cursor-pointer"><Upload className="w-3.5 h-3.5" />Attach PDF<input type="file" accept="application/pdf,image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} /></label>
            {form.attachmentName && <span className="text-slate-600">{form.attachmentName}</span>}
          </div>
          <button type="submit" className="px-5 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">{form.id ? 'Update Notice' : 'Publish Notice'}</button>
        </div>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {notices.length === 0 ? <p className="p-6 text-sm text-slate-500">No notices in Firestore yet.</p> : notices.map((n) => (
          <div key={n.id} className="p-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{n.titleEn}</p>
              <p className="text-xs text-slate-500">{n.category} · {n.publishDateBs || n.publishDate} · {n.published ? 'Published' : 'Draft'}{n.pinned ? ' · Pinned' : ''}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button type="button" onClick={() => setForm(n)} className="px-3 py-1.5 border border-slate-200 rounded text-xs cursor-pointer">Edit</button>
              <button type="button" onClick={() => del(n)} className="p-1.5 border border-red-100 text-red-600 rounded cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EventsManagerModule() {
  const { notify } = useApp();
  const [events, setEvents] = useState<SchoolEvent[]>([]);
  const [form, setForm] = useState<SchoolEvent>({
    id: '', titleEn: '', titleNe: '', category: 'Academic', dateAd: todayAd(), dateBs: adToBs(todayAd()),
    time: '', venue: '', description: '', published: true,
  });

  const load = () => listCollection<SchoolEvent>('events', [], 100).then(setEvents).catch(() => {});
  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = form.id || generateId('ev');
    await saveDocument('events', id, { ...form, id, dateBs: adToBs(form.dateAd) || form.dateBs });
    setForm({ id: '', titleEn: '', titleNe: '', category: 'Academic', dateAd: todayAd(), dateBs: adToBs(todayAd()), time: '', venue: '', description: '', published: true });
    notify('Event saved.', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Events & Academic Calendar (BS / AD)</h1>
      <form onSubmit={save} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input required placeholder="Event Title" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as SchoolEvent['category'] })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
            {['Academic', 'Sports', 'Cultural', 'Tour', 'Competition', 'Meeting', 'Holiday', 'Examination'].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="date" value={form.dateAd} onChange={(e) => setForm({ ...form, dateAd: e.target.value, dateBs: adToBs(e.target.value) })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input placeholder="BS Date (auto)" value={form.dateBs} onChange={(e) => setForm({ ...form, dateBs: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono" />
          <input placeholder="Time (e.g. 10:00 AM)" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input placeholder="Venue" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        </div>
        <textarea rows={2} placeholder="Event description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-xs"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />Published</label>
          <button type="submit" className="px-5 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">Save Event</button>
        </div>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {events.length === 0 ? <p className="p-6 text-sm text-slate-500">No events scheduled yet.</p> : events.map((ev) => (
          <div key={ev.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">{ev.titleEn}</p>
              <p className="text-xs text-slate-500 tabular-nums">{ev.category} · {ev.dateBs} BS ({ev.dateAd})</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setForm(ev)} className="px-3 py-1.5 border border-slate-200 rounded text-xs cursor-pointer">Edit</button>
              <button type="button" onClick={async () => { if (confirm('Delete event?')) { await removeDocument('events', ev.id); load(); } }} className="p-1.5 border border-red-100 text-red-600 rounded cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MediaLibraryModule() {
  const { notify } = useApp();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [form, setForm] = useState<MediaItem>({ id: '', title: '', type: 'image', url: '', caption: '', category: 'Campus', published: true });

  const load = () => listCollection<MediaItem>('media', [], 100).then(setItems).catch(() => {});
  useEffect(() => { load(); }, []);

  const upload = async (file: File) => {
    try {
      const up = await uploadSchoolFile(file, 'public/media');
      setForm((prev) => ({ ...prev, url: up.url, title: prev.title || file.name.replace(/\.[^.]+$/, ''), type: file.type.startsWith('video') ? 'video' : 'image' }));
      notify('File uploaded to Firebase Storage.', 'success');
    } catch {
      notify('Upload failed.', 'error');
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = form.id || generateId('media');
    await saveDocument('media', id, { ...form, id, createdAt: new Date().toISOString() });
    setForm({ id: '', title: '', type: 'image', url: '', caption: '', category: 'Campus', published: true });
    notify('Media item saved.', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Gallery & Media Library</h1>
      <form onSubmit={save} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as MediaItem['type'] })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
            <option value="image">Image</option>
            <option value="youtube">YouTube Video Embed</option>
            <option value="document">Document</option>
          </select>
          <input placeholder="Category (Campus, Sports, Cultural)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input required placeholder="Storage URL or YouTube URL" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className="md:col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input placeholder="Caption" value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <input type="file" accept="image/*,video/*" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} className="text-xs" />
          <button type="submit" className="px-5 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">Save to Library</button>
        </div>
      </form>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map((m) => (
          <div key={m.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {m.type === 'image' ? <img src={m.url} alt={m.title} referrerPolicy="no-referrer" className="h-32 w-full object-cover bg-slate-100" /> : <div className="h-32 bg-slate-900 text-white flex items-center justify-center text-xs">{m.type.toUpperCase()}</div>}
            <div className="p-3 flex items-center justify-between gap-2">
              <p className="text-xs font-medium truncate">{m.title}</p>
              <button type="button" onClick={async () => { if (confirm('Delete item?')) { await removeDocument('media', m.id); load(); } }} className="text-red-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DownloadsManagerModule() {
  const { notify } = useApp();
  const [items, setItems] = useState<DownloadItem[]>([]);
  const [form, setForm] = useState<DownloadItem>({ id: '', title: '', category: 'Admission Forms', fileUrl: '', fileType: 'pdf', description: '', publishDate: todayAd(), published: true });

  const load = () => listCollection<DownloadItem>('downloads', [], 100).then(setItems).catch(() => {});
  useEffect(() => { load(); }, []);

  const upload = async (file: File) => {
    try {
      const up = await uploadSchoolFile(file, 'public/downloads');
      const ext = file.name.split('.').pop() || 'file';
      setForm((prev) => ({ ...prev, fileUrl: up.url, fileName: up.name, fileType: ext, title: prev.title || file.name }));
      notify('Document uploaded.', 'success');
    } catch {
      notify('Upload failed.', 'error');
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = form.id || generateId('dl');
    await saveDocument('downloads', id, { ...form, id });
    setForm({ id: '', title: '', category: 'Admission Forms', fileUrl: '', fileType: 'pdf', description: '', publishDate: todayAd(), published: true });
    notify('Document published to Download Center.', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Downloads Manager</h1>
      <form onSubmit={save} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input required placeholder="Document Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">
            {DOWNLOAD_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input required placeholder="File URL or upload below" value={form.fileUrl} onChange={(e) => setForm({ ...form, fileUrl: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} className="text-xs" />
          <button type="submit" className="px-5 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer">Save Document</button>
        </div>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {items.length === 0 ? <p className="p-6 text-sm text-slate-500">No documents uploaded yet.</p> : items.map((d) => (
          <div key={d.id} className="p-4 flex items-center justify-between gap-4">
            <div><p className="text-sm font-semibold">{d.title}</p><p className="text-xs text-slate-500">{d.category} · {d.fileType.toUpperCase()}</p></div>
            <button type="button" onClick={async () => { if (confirm('Delete document?')) { await removeDocument('downloads', d.id); load(); } }} className="p-1.5 border border-red-100 text-red-600 rounded cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SmcManagerModule() {
  const { notify } = useApp();
  const [members, setMembers] = useState<SmcMember[]>([]);
  const [form, setForm] = useState<SmcMember>({ id: '', fullName: '', position: '', positionNe: '', tenure: '', isPublic: true, order: 1 });

  const load = () => listCollection<SmcMember>('smc', [], 50).then(setMembers).catch(() => {});
  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = form.id || generateId('smc');
    await saveDocument('smc', id, { ...form, id });
    setForm({ id: '', fullName: '', position: '', positionNe: '', tenure: '', isPublic: true, order: members.length + 1 });
    notify('SMC member saved.', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">School Management Committee (SMC)</h1>
      <form onSubmit={save} className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input required placeholder="Position (Chairperson, Member...)" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <input placeholder="Tenure (e.g. 2081–2084 BS)" value={form.tenure} onChange={(e) => setForm({ ...form, tenure: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        <button type="submit" className="px-4 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg h-10 cursor-pointer">Save Member</button>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {members.length === 0 ? <p className="p-6 text-sm text-slate-500">No committee members added yet.</p> : members.map((m) => (
          <div key={m.id} className="p-4 flex items-center justify-between">
            <div><p className="text-sm font-semibold">{m.fullName}</p><p className="text-xs text-slate-500">{m.position} {m.tenure ? `· ${m.tenure}` : ''}</p></div>
            <button type="button" onClick={async () => { if (confirm('Remove member?')) { await removeDocument('smc', m.id); load(); } }} className="text-red-600 text-xs cursor-pointer">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactMessagesModule() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const load = () => listCollection<ContactMessage>('messages', [], 100).then((r) => setMessages([...r].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')))).catch(() => {});
  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-slate-900">Contact Messages Inbox</h1>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {messages.length === 0 ? <p className="p-6 text-sm text-slate-500">No messages received yet.</p> : messages.map((m) => (
          <div key={m.id} className="p-5 space-y-2">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-slate-900">{m.subject} <span className="font-normal text-slate-500">— {m.senderName}</span></p>
              <span className="text-xs text-slate-400 tabular-nums">{new Date(m.createdAt).toLocaleString()}</span>
            </div>
            <p className="text-sm text-slate-700">{m.message}</p>
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span>{[m.email, m.phone].filter(Boolean).join(' · ') || 'No contact info'}</span>
              <div className="flex gap-2">
                {!m.read && <button type="button" onClick={async () => { await patchDocument('messages', m.id, { read: true }); load(); }} className="text-[#14532D] font-semibold cursor-pointer">Mark Read</button>}
                <button type="button" onClick={async () => { if (confirm('Delete message?')) { await removeDocument('messages', m.id); load(); } }} className="text-red-600 cursor-pointer">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
