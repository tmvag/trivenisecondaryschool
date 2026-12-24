import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { navigation, school } from "../data.js";

function Brand({ footer = false }) {
  return (
    <Link className={"brand" + (footer ? " brand--footer" : "")} to="/" aria-label={school.name + " home"}>
      <img src="/images/school-emblem.jpg" alt="" width="48" height="48" />
      <span className="brand__text"><strong>{school.name}</strong><small>{school.nepaliName}</small></span>
    </Link>
  );
}

function Header() {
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
      <div className="topbar"><div className="container topbar__inner">
        <span>{school.shortAddress}</span><a href={school.phoneLink}>Office: {school.phone}</a>
      </div></div>
      <header className="site-header"><div className="container site-header__inner">
        <Brand />
        <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen((open) => !open)}>
          <span /><span /><span />
        </button>
        <nav id="primary-navigation" className={"primary-nav" + (menuOpen ? " primary-nav--open" : "")} aria-label="Main navigation">
          {navigation.map((item) => <NavLink key={item.to} to={item.to} end={item.to === "/"} className={({ isActive }) => "primary-nav__link" + (isActive ? " is-active" : "")} onClick={() => setMenuOpen(false)}>{item.label}</NavLink>)}
          <NavLink className={({ isActive }) => "primary-nav__contact" + (isActive ? " is-active" : "")} to="/contact" onClick={() => setMenuOpen(false)}>Contact us <span aria-hidden="true">↗</span></NavLink>
        </nav>
      </div></header>
    </>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-about"><Brand footer /><p>{school.description}</p><span className="footer-location">📍 {school.shortAddress}</span></div>
        <div><h2 className="footer-heading">Explore</h2><div className="footer-links">{navigation.slice(1).map((item) => <Link key={item.to} to={item.to}>{item.label}</Link>)}</div></div>
        <div><h2 className="footer-heading">Get in touch</h2><p>{school.address}</p><a className="footer-phone" href={school.phoneLink}>{school.phone}</a><a className="footer-map" href={school.mapUrl} target="_blank" rel="noreferrer">Find us on Google Maps ↗</a></div>
      </div>
      <div className="footer-bottom"><div className="container footer-bottom__inner">
        <span>© {new Date().getFullYear()} {school.name}. All rights reserved.</span><a href="#top">Back to top ↑</a>
      </div></div>
    </footer>
  );
}

export default function SiteLayout({ children }) {
  return <div id="top" className="app-shell"><a className="skip-link" href="#main-content">Skip to content</a><Header />{children}<Footer /></div>;
}
