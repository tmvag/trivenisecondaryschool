import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation } from "react-router-dom";
import { navigation, notices as defaultNotices, school } from "../data.js";
import useCmsCollection from "../hooks/useCmsCollection.js";

function Brand({ footer = false, schoolData = school }) {
  return (
    <Link className={"brand" + (footer ? " brand--footer" : "")} to="/" aria-label={schoolData.name + " home"}>
      <img src={schoolData.logoUrl || "/images/logo.png"} alt={schoolData.name + " logo"} width="48" height="48" />
      <span className="brand__text"><strong>{schoolData.name}</strong><small>{schoolData.nepaliName}</small></span>
    </Link>
  );
}

function Header({ schoolData, navigationItems }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => { if (event.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);
  return (
    <>
      <div className="topbar"><div className="container topbar__inner"><span>{schoolData.shortAddress}</span><a href={schoolData.phoneLink}>Office: {schoolData.phone}</a></div></div>
      <header className="site-header"><div className="container site-header__inner">
        <Brand schoolData={schoolData} />
        <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen((open) => !open)}><span /><span /><span /></button>
        <nav id="primary-navigation" className={"primary-nav" + (menuOpen ? " primary-nav--open" : "")} aria-label="Main navigation">
          {navigationItems.map((item) => <NavLink key={item.to} to={item.to} end={item.to === "/"} className={({ isActive }) => "primary-nav__link" + (isActive ? " is-active" : "")} onClick={() => setMenuOpen(false)}>{item.label}</NavLink>)}
          <NavLink className={({ isActive }) => "primary-nav__contact" + (isActive ? " is-active" : "")} to="/contact" onClick={() => setMenuOpen(false)}>Contact us <span aria-hidden="true">↗</span></NavLink>
        </nav>
      </div></header>
    </>
  );
}

function noticeTimestamp(notice) {
  const rawDate = notice.isoDate || notice.date || notice.publishedAt || notice.createdAt || "";
  const parsed = Date.parse(String(rawDate).replace(/\s*\(Demo\)\s*/i, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function LatestNotice({ schoolData }) {
  const notices = useCmsCollection("notices", defaultNotices);
  const latestNotice = [...notices].sort((a, b) => noticeTimestamp(b) - noticeTimestamp(a))[0];
  const [popupOpen, setPopupOpen] = useState(Boolean(latestNotice));

  useEffect(() => {
    if (!popupOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setPopupOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [popupOpen]);

  if (!latestNotice) return null;
  const noticeUrl = "/notices/" + (latestNotice.slug || latestNotice.id);
  const tickerText = latestNotice.title + " — " + (latestNotice.description || "Please read the latest school notice.");

  return (
    <>
      <section className="notice-ticker" aria-label="Latest school notice">
        <span className="notice-ticker__label">LATEST NOTICE</span>
        <div className="notice-ticker__window">
          <div className="notice-ticker__track">
            <Link className="notice-ticker__item" to={noticeUrl}>{tickerText} <span>Read notice ↗</span></Link>
            <Link className="notice-ticker__item" to={noticeUrl} aria-hidden="true" tabIndex={-1}>{tickerText} <span>Read notice ↗</span></Link>
          </div>
        </div>
      </section>

      {popupOpen && createPortal((
        <div className="notice-popup-backdrop" role="presentation">
          <section className="notice-popup" role="dialog" aria-modal="true" aria-labelledby="latest-notice-title">
            <div className="notice-popup__topline"><span>{schoolData.name}</span><button className="notice-popup__close" type="button" onClick={() => setPopupOpen(false)} aria-label="Close notice">×</button></div>
            <div className="notice-popup__content">
              <p className="notice-popup__eyebrow">Latest school notice</p>
              {latestNotice.category && <span className="notice-popup__category">{latestNotice.category}</span>}
              <h2 id="latest-notice-title">{latestNotice.title}</h2>
              <p className="notice-popup__date">{latestNotice.date}</p>
              <p className="notice-popup__description">{latestNotice.description}</p>
              {String(latestNotice.category || "").toLowerCase().includes("demo") && <p className="notice-popup__demo">DEMO NOTICE — Sample content for website demonstration only.</p>}
              <div className="notice-popup__actions">
                <Link className="button button--primary" to={noticeUrl} onClick={() => setPopupOpen(false)}>Read full notice <span aria-hidden="true">↗</span></Link>
                <button className="button button--secondary" type="button" onClick={() => setPopupOpen(false)}>Skip for now</button>
              </div>
            </div>
            <div className="notice-popup__footer">Please check this section regularly for school updates.</div>
          </section>
        </div>
      ), document.body)}
    </>
  );
}

function Footer({ schoolData, navigationItems }) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-about"><Brand footer schoolData={schoolData} /><p>{schoolData.description}</p><span className="footer-location">📍 {schoolData.shortAddress}</span></div>
        <div><h2 className="footer-heading">Explore</h2><div className="footer-links">{navigationItems.filter((item) => item.to !== "/").map((item) => <Link key={item.to} to={item.to}>{item.label}</Link>)}<Link to="/programs">Faculties</Link></div></div>
        <div><h2 className="footer-heading">Get in touch</h2><p>{schoolData.address}</p><a className="footer-phone" href={schoolData.phoneLink}>{schoolData.phone}</a><a className="footer-map" href={schoolData.mapUrl} target="_blank" rel="noreferrer">Find us on Google Maps ↗</a></div>
      </div>
      <div className="footer-bottom"><div className="container footer-bottom__inner"><span>© {new Date().getFullYear()} {schoolData.name}. All rights reserved.</span><a href="#top">Back to top ↑</a></div></div>
    </footer>
  );
}

export default function SiteLayout({ children }) {
  const schoolData = useCmsCollection("siteSettings", [school])[0] || school;
  const navigationItems = useCmsCollection("navigation", navigation);
  const themeStyle = {"--green":schoolData.primaryColor||"#14532d","--green-dark":schoolData.darkColor||"#0d3821","--green-deep":schoolData.darkColor||"#092817","--gold":schoolData.accentColor||"#d8b66d"};
  return <div id="top" className="app-shell" style={themeStyle}><a className="skip-link" href="#main-content">Skip to content</a><Header schoolData={schoolData} navigationItems={navigationItems} /><LatestNotice schoolData={schoolData} /><div>{children}</div><Footer schoolData={schoolData} navigationItems={navigationItems} /></div>;
}
