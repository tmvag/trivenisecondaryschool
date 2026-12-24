import { useEffect, useState } from 'react';
import { Mail, Users } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { listPublicCollection, where } from '../../lib/db';
import { StaffMember, Teacher } from '../../lib/types';
import { SafeImage } from '../../components/SafeImage';

export function TeachersPage() {
  const { t } = useApp();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [tab, setTab] = useState<'teachers' | 'staff'>('teachers');

  useEffect(() => {
    Promise.all([
      listPublicCollection<Teacher>('teachers', [where('isPublic', '==', true)], 100),
      listPublicCollection<StaffMember>('staff', [where('isPublic', '==', true)], 100),
    ]).then(([ts, st]) => {
      setTeachers(ts.filter((x) => x.status !== 'Archived').sort((a, b) => (a.order || 0) - (b.order || 0)));
      setStaff(st.filter((x) => x.status !== 'Archived'));
    });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900">
            {t('Our Teachers & Staff', 'हाम्रा शिक्षक तथा कर्मचारीहरू')}
          </h1>
          <p className="text-slate-600 mt-2">
            {t('Only records marked as publicly visible by school administration are displayed here.', 'विद्यालय प्रशासनद्वारा सार्वजनिक रूपमा प्रकाशित विवरण मात्र यहाँ देखाइन्छ।')}
          </p>
        </div>
        <div className="inline-flex bg-slate-100 p-1 rounded-lg border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => setTab('teachers')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
              tab === 'teachers' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('Teachers', 'शिक्षकहरू')} ({teachers.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('staff')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
              tab === 'staff' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('Staff', 'कर्मचारीहरू')} ({staff.length})
          </button>
        </div>
      </div>

      {tab === 'teachers' ? (
        teachers.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-600">
              {t('No teacher profiles have been published yet. Administrators can add faculty records in Admin → Teacher Management.', 'हालसम्म कुनै शिक्षकको विवरण प्रकाशित गरिएको छैन।')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {teachers.map((teacher) => (
              <div key={teacher.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                <div className="aspect-[4/3] bg-slate-100">
                  <SafeImage
                    src={teacher.photoUrl}
                    alt={teacher.fullName}
                    className="w-full h-full object-cover object-top"
                    fallbackTitle={teacher.fullName}
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-slate-900">
                      {t(teacher.fullName, teacher.nameNe)}
                    </h2>
                    <p className="text-sm font-medium text-[#14532D]">{teacher.designation}</p>
                    <p className="text-xs text-slate-500 mt-2">
                      {[teacher.subject, teacher.department, teacher.qualification].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  {teacher.email && (
                    <a href={`mailto:${teacher.email}`} className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-[#14532D]">
                      <Mail className="w-3.5 h-3.5" />
                      {teacher.email}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : staff.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-600">
            {t('No staff profiles have been published yet. Administrators can add staff records in Admin → Staff Management.', 'हालसम्म कुनै कर्मचारीको विवरण प्रकाशित गरिएको छैन।')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {staff.map((member) => (
            <div key={member.id} className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
              <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 border border-slate-200">
                <SafeImage src={member.photoUrl} alt={member.fullName} className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <h2 className="font-semibold text-slate-900 truncate">{member.fullName}</h2>
                <p className="text-sm text-[#14532D] truncate">{member.designation}</p>
                {member.department && <p className="text-xs text-slate-500 truncate mt-0.5">{member.department}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
