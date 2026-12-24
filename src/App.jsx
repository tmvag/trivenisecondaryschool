import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation, Link } from "react-router-dom";
import SiteLayout from "./components/SiteLayout.jsx";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Programs from "./pages/Programs.jsx";
import Principal from "./pages/Principal.jsx";
import Teachers from "./pages/Teachers.jsx";
import Notices from "./pages/Notices.jsx";
import Gallery from "./pages/Gallery.jsx";
import Admissions from "./pages/Admissions.jsx";
import Contact from "./pages/Contact.jsx";
import { school } from "./data.js";

function RouteEffects() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const pageName = location.pathname === "/" ? "Home" : location.pathname.slice(1).replace(/^./, (letter) => letter.toUpperCase());
    document.title = pageName + " | " + school.name;
  }, [location.pathname]);
  return null;
}

function NotFound() {
  return <main id="main-content" className="not-found container"><p className="eyebrow">404 · PAGE NOT FOUND</p><h1>This page could not be found.</h1><p>The page may have moved or the address may be incorrect.</p><Link className="button button--primary" to="/">Return to homepage</Link></main>;
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <RouteEffects />
      <SiteLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/programs" element={<Programs />} />
          <Route path="/principal" element={<Principal />} />
          <Route path="/teachers" element={<Teachers />} />
          <Route path="/notices" element={<Notices />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/admissions" element={<Admissions />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </SiteLayout>
    </BrowserRouter>
  );
}

export default function App() { return <AppRoutes />; }
