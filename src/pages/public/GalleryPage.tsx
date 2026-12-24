import { useEffect, useState } from 'react';
import { Image as ImageIcon, PlayCircle } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { listPublicCollection, where } from '../../lib/db';
import { MediaItem } from '../../lib/types';
import { SafeImage } from '../../components/SafeImage';

function toYoutubeEmbed(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{6,})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

export function GalleryPage() {
  const { t } = useApp();
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'image' | 'youtube'>('all');

  useEffect(() => {
    listPublicCollection<MediaItem>('media', [where('published', '==', true)], 100).then(setMedia);
  }, []);

  const visible = media.filter((m) => filter === 'all' || m.type === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900">
            {t('Photo & Video Gallery', 'फोटो तथा भिडियो ग्यालेरी')}
          </h1>
          <p className="text-slate-600 mt-2">
            {t('Campus moments, events, and educational videos uploaded by the school.', 'विद्यालयका कार्यक्रम, परिसर तथा शैक्षिक भिडियोहरू।')}
          </p>
        </div>
        <div className="inline-flex bg-slate-100 p-1 rounded-lg border border-slate-200 shrink-0">
          {(['all', 'image', 'youtube'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                filter === k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {k === 'all' ? t('All Media', 'सबै') : k === 'image' ? t('Photos', 'फोटो') : t('Videos', 'भिडियो')}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <ImageIcon className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-600">
            {t('No gallery items published yet. Administrators can upload photos and embed YouTube videos in Admin → Gallery.', 'हालसम्म कुनै ग्यालेरी सामग्री प्रकाशित भएको छैन।')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((item) => {
            const yt = item.type === 'youtube' ? toYoutubeEmbed(item.url) : null;
            return (
              <div key={item.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                {yt ? (
                  <div className="aspect-video bg-slate-900">
                    <iframe
                      src={yt}
                      title={item.title}
                      className="w-full h-full border-0"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="aspect-[4/3] bg-slate-100">
                    <SafeImage src={item.url} alt={item.title} className="w-full h-full object-cover" fallbackTitle={item.title} />
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-center gap-1.5 text-xs text-[#14532D] font-medium mb-1">
                    {item.type === 'youtube' && <PlayCircle className="w-3.5 h-3.5" />}
                    <span>{item.category || (item.type === 'youtube' ? 'Video' : 'Photo')}</span>
                  </div>
                  <h2 className="text-base font-semibold text-slate-900">{item.title}</h2>
                  {item.caption && <p className="text-xs text-slate-600 mt-1">{item.caption}</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
