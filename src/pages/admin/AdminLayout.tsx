import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  CheckSquare,
  ClipboardList,
  Database,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  Globe,
  GraduationCap,
  HardDriveDownload,
  Image,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Navigation,
  Settings,
  Shield,
  Sliders,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { signOutUser } from '../../lib/firebase';
import { BrandEmblem } from '../../components/BrandEmblem';

interface NavGroup {
  label: string;
  items: { to: string; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

export const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/admin/website-overview', label: 'Website Overview', icon: Globe },
    ],
  },
  {
    label: 'Website Builder',
    items: [
      { to: '/admin/homepage-builder', label: 'Homepage Builder', icon: Layers },
      { to: '/admin/website-settings', label: 'Website Settings', icon: Settings },
      { to: '/admin/navigation', label: 'Navigation Manager', icon: Navigation },
      { to: '/admin/sliders', label: 'Slider Manager', icon: Image },
      { to: '/admin/pages', label: 'Page Manager', icon: FileText },
      { to: '/admin/about-school', label: 'About School', icon: BookOpen },
      { to: '/admin/languages', label: 'Language Management', icon: Globe },
      { to: '/admin/seo', label: 'SEO Management', icon: BarChart3 },
    ],
  },
  {
    label: 'Content & Media',
    items: [
      { to: '/admin/notices', label: 'Notice Manager', icon: Bell },
      { to: '/admin/events', label: 'Events & Calendar', icon: Calendar },
      { to: '/admin/gallery', label: 'Gallery', icon: Image },
      { to: '/admin/media-library', label: 'Media Library', icon: FolderOpen },
      { to: '/admin/downloads', label: 'Downloads', icon: Download },
      { to: '/admin/smc', label: 'Management Committee', icon: Users },
      { to: '/admin/messages', label: 'Contact Messages', icon: Mail },
    ],
  },
  {
    label: 'Academics & People',
    items: [
      { to: '/admin/academics', label: 'Academic Management', icon: BookOpen },
      { to: '/admin/classes', label: 'Class Management', icon: Layers },
      { to: '/admin/subjects', label: 'Subject Management', icon: ClipboardList },
      { to: '/admin/students', label: 'Student Management', icon: GraduationCap },
      { to: '/admin/teachers', label: 'Teacher Management', icon: UserCheck },
      { to: '/admin/staff', label: 'Staff Management', icon: Users },
      { to: '/admin/attendance', label: 'Attendance', icon: CheckSquare },
    ],
  },
  {
    label: 'Exams, Admissions & Finance',
    items: [
      { to: '/admin/examinations', label: 'Examination', icon: ClipboardList },
      { to: '/admin/results', label: 'Results', icon: Award },
      { to: '/admin/admissions', label: 'Admission Applications', icon: FileText },
      { to: '/admin/fees', label: 'Fee Management', icon: Wallet },
      { to: '/admin/scholarships', label: 'Scholarship Management', icon: Award },
    ],
  },
  {
    label: 'System & Security',
    items: [
      { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
      { to: '/admin/users', label: 'User Management', icon: Users },
      { to: '/admin/roles', label: 'Roles & Permissions', icon: Shield },
      { to: '/admin/firebase-status', label: 'Firebase Status', icon: Database },
      { to: '/admin/audit-logs', label: 'Audit Logs', icon: Activity },
      { to: '/admin/backup', label: 'Backup & Export', icon: HardDriveDownload },
      { to: '/admin/settings', label: 'General Settings', icon: Sliders },
    ],
  },
];

export function AdminLayout() {
  const { settings, user, effectiveRole } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  const currentLabel =
    ADMIN_NAV_GROUPS.flatMap((g) => g.items).find((i) => location.pathname === i.to)?.label ||
    'Dashboard';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0A2E1A] text-emerald-50">
      <div className="px-4 py-4 border-b border-emerald-900 flex items-center justify-between gap-2">
        <Link to="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
          <BrandEmblem src={settings.logoUrl} alt={settings.nameEn} size="sm" />
          <div className="min-w-0">
            <p className="font-display text-sm font-semibold text-white truncate">Triveni SMIS</p>
            <p className="text-[11px] text-emerald-200/80 font-mono truncate">Code {settings.schoolCode}</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden p-1.5 rounded text-emerald-200 hover:bg-emerald-900 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-2.5 mb-1.5 text-[11px] font-semibold text-emerald-300/70 tracking-wide">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                        isActive
                          ? 'bg-[#166534] text-[#FEF08A]'
                          : 'text-emerald-100/85 hover:bg-emerald-900/70 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-emerald-900 space-y-2">
        <div className="px-2.5 py-2 rounded-lg bg-emerald-950/60">
          <p className="text-xs font-medium text-white truncate">{user?.email}</p>
          <p className="text-[11px] text-[#FDE047] capitalize">{effectiveRole.replace('_', ' ')}</p>
        </div>
        <button
          type="button"
          onClick={() => signOutUser()}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium text-emerald-100 hover:bg-emerald-900 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F7F5] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 border-r border-emerald-950 no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] h-full shadow-2xl">{sidebarContent}</div>
          <div className="flex-1 bg-black/50" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="text-slate-400 hidden sm:inline">Admin</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">{currentLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Live Site
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
