import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicLayout } from './components/PublicLayout';
import { AppProvider } from './contexts/AppContext';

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

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
