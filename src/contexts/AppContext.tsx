import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_SUPER_ADMIN_EMAIL,
  db,
  testConnection,
} from '../lib/firebase';
import {
  INITIAL_HOMEPAGE_SECTIONS,
  INITIAL_NAVIGATION,
  INITIAL_PROGRAMS,
  INITIAL_SCHOOL_SETTINGS,
  INITIAL_SLIDES,
} from '../lib/defaults';
import {
  fetchPublicSchoolSettings,
  listPublicCollection,
  orderBy,
  where,
} from '../lib/db';
import {
  AcademicProgram,
  HomepageSection,
  Language,
  NavigationItem,
  Notice,
  SchoolSettings,
  Slide,
  UserProfile,
  UserRole,
} from '../lib/types';

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  effectiveRole: UserRole | 'guest';
  isStaff: boolean;
  isSuperAdmin: boolean;
  isSchoolAdmin: boolean;
  firebaseConnected: boolean;
  lang: Language;
  setLang: (lang: Language) => void;
  t: (en: string, ne?: string) => string;
  settings: SchoolSettings;
  navigation: NavigationItem[];
  homepageSections: HomepageSection[];
  slides: Slide[];
  programs: AcademicProgram[];
  tickerNotices: Notice[];
  publicLoading: boolean;
  refreshPublicData: () => Promise<void>;
  notify: (text: string, type?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STAFF_ROLES: UserRole[] = [
  'super_admin',
  'principal',
  'school_admin',
  'teacher',
  'accountant',
  'exam_controller',
  'content_editor',
  'dept_head',
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [firebaseConnected, setFirebaseConnected] = useState(true);

  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('tss_lang');
    return saved === 'ne' ? 'ne' : 'en';
  });

  const [settings, setSettings] = useState<SchoolSettings>(INITIAL_SCHOOL_SETTINGS);
  const [navigation, setNavigation] = useState<NavigationItem[]>(INITIAL_NAVIGATION);
  const [homepageSections, setHomepageSections] = useState<HomepageSection[]>(INITIAL_HOMEPAGE_SECTIONS);
  const [slides, setSlides] = useState<Slide[]>(INITIAL_SLIDES);
  const [programs, setPrograms] = useState<AcademicProgram[]>(INITIAL_PROGRAMS);
  const [tickerNotices, setTickerNotices] = useState<Notice[]>([]);
  const [publicLoading, setPublicLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    localStorage.setItem('tss_lang', next);
  }, []);

  const t = useCallback(
    (en: string, ne?: string) => (lang === 'ne' && ne && ne.trim() ? ne : en),
    [lang],
  );

  const notify = useCallback((text: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const refreshPublicData = useCallback(async () => {
    setPublicLoading(true);
    try {
      const [s, navs, secs, sld, progs, nts] = await Promise.all([
        fetchPublicSchoolSettings(),
        listPublicCollection<NavigationItem>('navigation', [orderBy('order', 'asc')], 40),
        listPublicCollection<HomepageSection>('homepageSections', [orderBy('order', 'asc')], 30),
        listPublicCollection<Slide>('sliders', [where('published', '==', true)], 20),
        listPublicCollection<AcademicProgram>('programs', [orderBy('order', 'asc')], 20),
        listPublicCollection<Notice>('notices', [where('published', '==', true)], 25),
      ]);

      setSettings(s);
      document.documentElement.style.setProperty('--school-primary', s.primaryColor || '#14532D');
      document.documentElement.style.setProperty('--school-accent', s.accentColor || '#CA8A04');
      if (s.seoTitle) document.title = s.seoTitle;

      if (navs.length > 0) setNavigation(navs);
      if (secs.length > 0) setHomepageSections(secs);
      if (sld.length > 0) setSlides([...sld].sort((a, b) => a.order - b.order));
      if (progs.length > 0) setPrograms(progs.filter((p) => p.active !== false));

      const sortedNotices = [...nts].sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return (b.publishDate || '').localeCompare(a.publishDate || '');
      });
      setTickerNotices(sortedNotices.filter((n) => n.showInTicker || n.pinned).slice(0, 10));
    } finally {
      setPublicLoading(false);
    }
  }, []);

  useEffect(() => {
    testConnection().then(setFirebaseConnected);
    refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setProfile(null);
        setAuthReady(true);
        return;
      }

      const isBootstrap =
        currentUser.emailVerified &&
        currentUser.email === BOOTSTRAP_SUPER_ADMIN_EMAIL;

      try {
        const userRef = doc(db, 'users', currentUser.uid);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          if (isBootstrap && data.role !== 'super_admin') {
            const promoted: UserProfile = {
              ...data,
              role: 'super_admin',
              active: true,
              updatedAt: new Date().toISOString(),
            };
            await setDoc(userRef, promoted, { merge: true });
            setProfile(promoted);
          } else {
            setProfile({ ...data, uid: currentUser.uid });
          }
        } else {
          const newProfile: UserProfile = {
            uid: currentUser.uid,
            email: currentUser.email || '',
            displayName: currentUser.displayName || currentUser.email || 'User',
            photoUrl: currentUser.photoURL || '',
            role: isBootstrap ? 'super_admin' : 'student',
            active: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          try {
            await setDoc(userRef, newProfile);
          } catch (err) {
            console.warn('Could not auto-create user profile doc:', err);
          }
          setProfile(newProfile);
        }
      } catch (err) {
        console.warn('Error loading user profile:', err);
        setProfile({
          uid: currentUser.uid,
          email: currentUser.email || '',
          displayName: currentUser.displayName || 'User',
          role: isBootstrap ? 'super_admin' : 'student',
          active: true,
        });
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  const effectiveRole: UserRole | 'guest' = user
    ? user.emailVerified && user.email === BOOTSTRAP_SUPER_ADMIN_EMAIL
      ? 'super_admin'
      : profile?.active
        ? profile.role
        : 'guest'
    : 'guest';

  const isStaff = STAFF_ROLES.includes(effectiveRole as UserRole);
  const isSuperAdmin = effectiveRole === 'super_admin';
  const isSchoolAdmin =
    effectiveRole === 'super_admin' ||
    effectiveRole === 'principal' ||
    effectiveRole === 'school_admin';

  return (
    <AppContext.Provider
      value={{
        authReady,
        user,
        profile,
        effectiveRole,
        isStaff,
        isSuperAdmin,
        isSchoolAdmin,
        firebaseConnected,
        lang,
        setLang,
        t,
        settings,
        navigation,
        homepageSections,
        slides,
        programs,
        tickerNotices,
        publicLoading,
        refreshPublicData,
        notify,
      }}
    >
      {children}
      {/* Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0 no-print">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-lg px-4 py-3 text-sm font-medium shadow-lg border transition-all ${
              toast.type === 'success'
                ? 'bg-[#14532D] text-white border-[#166534]'
                : toast.type === 'error'
                  ? 'bg-red-800 text-white border-red-900'
                  : 'bg-slate-900 text-white border-slate-800'
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
