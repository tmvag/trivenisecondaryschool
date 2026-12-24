import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicLayout } from './components/PublicLayout';
import { AppProvider, useApp } from './contexts/AppContext';

import { HomePage } from './pages/public/HomePage';
import { AboutPage, DynamicCmsPage } from './pages/public/AboutPage';
import { AcademicsPage } from './pages/public/AcademicsPage';
import { TeachersPage } from './pages/public/TeachersPage';
import { NoticeDetailPage, NoticesPage } from './pages/public/NoticesPage';
import { AdmissionsPage } from './pages/public/AdmissionsPage';
import { ResultsPage } from './pages/public/ResultsPage';
import { GalleryPage } from './pages/public/GalleryPage';
import { DownloadsPage } from './pages/public/DownloadsPage';
import { EventsPage } from './pages/public/EventsPage';
import { ContactPage } from './pages/public/ContactPage';
import { ParentPortalPage, StudentPortalPage } from './pages/portal/PortalPages';

import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import {
  HomepageBuilderModule,
  NavigationManagerModule,
  PageManagerModule,
  SliderManagerModule,
  WebsiteOverviewModule,
  WebsiteSettingsModule,
} from './pages/admin/modules/WebsiteBuilderModules';
import {
  ContactMessagesModule,
  DownloadsManagerModule,
  EventsManagerModule,
  MediaLibraryModule,
  NoticeManagerModule,
  SmcManagerModule,
} from './pages/admin/modules/ContentModules';
import {
  AcademicManagementModule,
  AttendanceManagerModule,
  ClassManagerModule,
  StaffManagerModule,
  StudentManagerModule,
  SubjectManagerModule,
  TeacherManagerModule,
} from './pages/admin/modules/AcademicModules';
import {
  AdmissionsReviewModule,
  ExaminationManagerModule,
  FeeManagerModule,
  ResultsManagerModule,
  ScholarshipManagerModule,
} from './pages/admin/modules/ExamFinanceModules';
import {
  AuditLogsModule,
  BackupExportModule,
  FirebaseStatusModule,
  ReportsAnalyticsModule,
  RoleManagementModule,
  UserManagementModule,
} from './pages/admin/modules/SystemModules';

function RequireStaff({ children }: { children: React.ReactNode }) {
  const { authReady, user, isStaff } = useApp();
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7F5] text-sm text-slate-600">
        Verifying session...
      </div>
    );
  }
  if (!user || !isStaff) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
}

function PublicWrap({ children }: { children: React.ReactNode }) {
  return <PublicLayout>{children}</PublicLayout>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            {/* Public School Website Routes */}
            <Route path="/" element={<PublicWrap><HomePage /></PublicWrap>} />
            <Route path="/about" element={<PublicWrap><AboutPage /></PublicWrap>} />
            <Route path="/academics" element={<PublicWrap><AcademicsPage /></PublicWrap>} />
            <Route path="/teachers" element={<PublicWrap><TeachersPage /></PublicWrap>} />
            <Route path="/notices" element={<PublicWrap><NoticesPage /></PublicWrap>} />
            <Route path="/notices/:id" element={<PublicWrap><NoticeDetailPage /></PublicWrap>} />
            <Route path="/admissions" element={<PublicWrap><AdmissionsPage /></PublicWrap>} />
            <Route path="/results" element={<PublicWrap><ResultsPage /></PublicWrap>} />
            <Route path="/gallery" element={<PublicWrap><GalleryPage /></PublicWrap>} />
            <Route path="/downloads" element={<PublicWrap><DownloadsPage /></PublicWrap>} />
            <Route path="/events" element={<PublicWrap><EventsPage /></PublicWrap>} />
            <Route path="/contact" element={<PublicWrap><ContactPage /></PublicWrap>} />
            <Route path="/pages/:slug" element={<PublicWrap><DynamicCmsPage /></PublicWrap>} />

            {/* Student & Parent Portals */}
            <Route path="/portal/student" element={<PublicWrap><StudentPortalPage /></PublicWrap>} />
            <Route path="/portal/parent" element={<PublicWrap><ParentPortalPage /></PublicWrap>} />

            {/* Admin Auth */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Protected Admin Dashboard (all 36 SMIS & CMS modules) */}
            <Route
              path="/admin"
              element={
                <RequireStaff>
                  <AdminLayout />
                </RequireStaff>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="website-overview" element={<WebsiteOverviewModule />} />
              <Route path="homepage-builder" element={<HomepageBuilderModule />} />
              <Route path="website-settings" element={<WebsiteSettingsModule mode="full" />} />
              <Route path="navigation" element={<NavigationManagerModule />} />
              <Route path="sliders" element={<SliderManagerModule />} />
              <Route path="notices" element={<NoticeManagerModule />} />
              <Route path="pages" element={<PageManagerModule defaultCategory="general" />} />
              <Route path="about-school" element={<PageManagerModule defaultCategory="about" />} />
              <Route path="academics" element={<AcademicManagementModule />} />
              <Route path="students" element={<StudentManagerModule />} />
              <Route path="teachers" element={<TeacherManagerModule />} />
              <Route path="staff" element={<StaffManagerModule />} />
              <Route path="classes" element={<ClassManagerModule />} />
              <Route path="subjects" element={<SubjectManagerModule />} />
              <Route path="attendance" element={<AttendanceManagerModule />} />
              <Route path="examinations" element={<ExaminationManagerModule />} />
              <Route path="results" element={<ResultsManagerModule />} />
              <Route path="admissions" element={<AdmissionsReviewModule />} />
              <Route path="fees" element={<FeeManagerModule />} />
              <Route path="scholarships" element={<ScholarshipManagerModule />} />
              <Route path="events" element={<EventsManagerModule />} />
              <Route path="gallery" element={<MediaLibraryModule />} />
              <Route path="media-library" element={<MediaLibraryModule />} />
              <Route path="downloads" element={<DownloadsManagerModule />} />
              <Route path="smc" element={<SmcManagerModule />} />
              <Route path="messages" element={<ContactMessagesModule />} />
              <Route path="reports" element={<ReportsAnalyticsModule />} />
              <Route path="users" element={<UserManagementModule />} />
              <Route path="roles" element={<RoleManagementModule />} />
              <Route path="languages" element={<WebsiteSettingsModule mode="language" />} />
              <Route path="seo" element={<WebsiteSettingsModule mode="seo" />} />
              <Route path="firebase-status" element={<FirebaseStatusModule />} />
              <Route path="audit-logs" element={<AuditLogsModule />} />
              <Route path="backup" element={<BackupExportModule />} />
              <Route path="settings" element={<WebsiteSettingsModule mode="general" />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
