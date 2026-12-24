import { useEffect, useState } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { listPublicCollection, where } from '../../lib/db';
import { SchoolEvent } from '../../lib/types';

export function EventsPage() {
  const { t } = useApp();
  const [events, setEvents] = useState<SchoolEvent[]>([]);

  useEffect(() => {
    listPublicCollection<SchoolEvent>('events', [where('published', '==', true)], 100).then((res) =>
      setEvents([...res].sort((a, b) => (a.dateAd || '').localeCompare(b.dateAd || ''))),
    );
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900">
          {t('School Events & Academic Calendar', 'कार्यक्रम तथा शैक्षिक क्यालेन्डर')}
        </h1>
        <p className="text-slate-600 mt-2">
          {t('Dual Bikram Sambat (BS) and Gregorian (AD) schedule of school activities, examinations, and holidays.', 'वि.सं. र ई.सं. दुवै मितिमा विद्यालयका कार्यक्रम र बिदाहरू।')}
        </p>
      </div>

      {events.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-600">
            {t('No events have been scheduled yet. Administrators can publish events in Admin → Events & Calendar.', 'हालसम्म कुनै कार्यक्रम प्रकाशित भएको छैन।')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((ev) => (
            <div key={ev.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#14532D]">{ev.category}</span>
                <span className="font-mono tabular-nums text-slate-500">{ev.dateAd}</span>
              </div>
              <h2 className="font-display text-xl font-semibold text-slate-900">
                {t(ev.titleEn, ev.titleNe)}
              </h2>
              {ev.dateBs && (
                <p className="text-xs font-medium text-amber-800 tabular-nums">
                  {t('BS Date', 'वि.सं. मिति')}: {ev.dateBs} BS {ev.time ? `· ${ev.time}` : ''}
                </p>
              )}
              {ev.venue && (
                <p className="text-xs text-slate-600 inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {ev.venue}
                </p>
              )}
              <p className="text-sm text-slate-600 leading-relaxed">{ev.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
