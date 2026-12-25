import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation, Link } from "react-router-dom";
import SiteLayout from "./components/SiteLayout.jsx";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Programs from "./pages/Programs.jsx";
import FacultyDetail from "./pages/FacultyDetail.jsx";
import Principal from "./pages/Principal.jsx";
import Teachers from "./pages/Teachers.jsx";
import Notices from "./pages/Notices.jsx";
import NoticeDetail from "./pages/NoticeDetail.jsx";
import Gallery from "./pages/Gallery.jsx";
import Admissions from "./pages/Admissions.jsx";
import Contact from "./pages/Contact.jsx";
import Documents from "./pages/Documents.jsx";
import AdminPanel from "./pages/AdminPanel.jsx";
import { school } from "./data.js";

function RouteEffects() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const pageName = location.pathname === "/" ? "Home" : location.pathname.split("/").filter(Boolean).slice(-1)[0].replace(/-/g, " ").replace(/^./, (letter) => letter.toUpperCase());
    document.title = (location.pathname.startsWith("/admin") ? "Admin Portal" : pageName) + " | " + school.name;
  }, [location.pathname]);
  return null;
}

function NotFound() {
  return <main id="main-content" className="not-found container"><p className="eyebrow">404 · PAGE NOT FOUND</p><h1>This page could not be found.</h1><p>The page may have moved or the address may be incorrect.</p><Link className="button button--primary" to="/">Return to homepage</Link></main>;
}

function PublicWebsite() {
  return <SiteLayout><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/about" element={<About />} />
    <Route path="/programs" element={<Programs />} />
    <Route path="/faculties/:slug" element={<FacultyDetail />} />
    <Route path="/principal" element={<Principal />} />
    <Route path="/teachers" element={<Teachers />} />
    <Route path="/notices" element={<Notices />} />
    <Route path="/notices/:noticeId" element={<NoticeDetail />} />
    <Route path="/gallery" element={<Gallery />} />
    <Route path="/documents" element={<Documents />} />
    <Route path="/admissions" element={<Admissions />} />
    <Route path="/contact" element={<Contact />} />
    <Route path="*" element={<NotFound />} />
  </Routes></SiteLayout>;
}

function AppRoutes() {
  return <BrowserRouter><RouteEffects /><Routes>
    <Route path="/admin/*" element={<AdminPanel />} />
    <Route path="/*" element={<PublicWebsite />} />
  </Routes></BrowserRouter>;
}

export default function App() { return <AppRoutes />; }
