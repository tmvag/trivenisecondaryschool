import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import { school } from "../data.js";
import useCmsCollection from "../hooks/useCmsCollection.js";

export default function Contact() {
  const site = useCmsCollection("siteSettings", [school])[0] || school;
  return (
    <main id="main-content">
      <PageHero eyebrow="WE WOULD LOVE TO HEAR FROM YOU" title="Contact us" description="Get in touch for information about admissions, academic programs and school services." />
      <section className="section"><div className="container">
        <SectionHeading eyebrow="SCHOOL OFFICE" title="How can we help?" description="Students, parents, guardians and community members are welcome to contact the site." />
        <div className="contact-grid">
          <article className="contact-card"><span className="contact-card__icon">⌖</span><h2>Visit us</h2><p>{site.address}</p><a href={site.mapUrl} target="_blank" rel="noreferrer" className="text-link">Open Google Maps ↗</a></article>
          <article className="contact-card"><span className="contact-card__icon">☎</span><h2>Call the office</h2><p>For enquiries and current school information.</p><a href={site.phoneLink} className="text-link">{site.phone} ↗</a></article>
          <article className="contact-card"><span className="contact-card__icon">▣</span><h2>School details</h2><p>School code: {site.schoolCode}</p><Link to="/about" className="text-link">About the school →</Link></article>
        </div>
      </div></section>
      <section className="section section--soft"><div className="container contact-location">
        <div><p className="eyebrow eyebrow--green">FIND OUR SCHOOL</p><h2 className="display-heading">Triveni Secondary School</h2><p>{site.address}</p><a className="button button--primary" href={site.mapUrl} target="_blank" rel="noreferrer">Get directions ↗</a></div>
        <div className="map-panel"><span className="map-panel__pin">⌖</span><strong>Triveni Secondary School</strong><span>{site.shortAddress}</span><a href={site.mapUrl} target="_blank" rel="noreferrer">Open map ↗</a></div>
      </div></section>
    </main>
  );
}
