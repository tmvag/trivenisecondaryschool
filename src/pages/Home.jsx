import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { galleryAlbums as defaultAlbums, notices as defaultNotices, programs as defaultPrograms, school, slides as defaultSlides } from "../data.js";
import useCmsCollection from "../hooks/useCmsCollection.js";
import SectionHeading from "../components/SectionHeading.jsx";

export default function Home() {
  const slides = useCmsCollection("slides", defaultSlides);
  const galleryAlbums = useCmsCollection("galleryAlbums", defaultAlbums).filter((album) => Array.isArray(album.photos) && album.photos.length);
  const notices = useCmsCollection("notices", defaultNotices);
  const programs = useCmsCollection("programs", defaultPrograms);
  const site = useCmsCollection("siteSettings", [school])[0] || school;
  const [activeSlide, setActiveSlide] = useState(0);
  const slide = slides[activeSlide] || slides[0];
  const newestAlbum = galleryAlbums[0];
  useEffect(() => {
    if (activeSlide >= slides.length) setActiveSlide(0);
  }, [slides.length, activeSlide]);
  useEffect(() => {
    if (slides.length < 2) return undefined;
    const timer = window.setInterval(() => setActiveSlide((current) => (current + 1) % slides.length), 6000);
    return () => window.clearInterval(timer);
  }, [slides.length]);
  const moveSlide = (direction) => setActiveSlide((current) => (current + direction + slides.length) % slides.length);

  return (
    <main id="main-content">
      <section className="hero">
        <div className="hero__image" key={slide.image}><img src={slide.image} alt="" fetchPriority="high" /></div>
        <div className="hero__overlay" />
        <div className="container hero__content">
          <p className="eyebrow">{slide.eyebrow}</p>
          <h1>{slide.title}<br /><span>{slide.highlight}</span></h1>
          <p className="hero__description">{slide.description}</p>
          <div className="hero__actions"><Link className="button button--gold" to="/about">Discover our school <span>↗</span></Link><Link className="button button--outline" to="/admissions">Admission information</Link></div>
        </div>
        <div className="container hero__controls">
          <div className="hero__dots" aria-label="Choose hero slide">
            {slides.map((item, index) => <button key={item.image} type="button" className={index === activeSlide ? "is-active" : ""} aria-label={"Show slide " + (index + 1)} aria-pressed={index === activeSlide} onClick={() => setActiveSlide(index)} />)}
          </div>
          <div className="hero__arrows"><button type="button" onClick={() => moveSlide(-1)} aria-label="Previous slide">←</button><span>{String(activeSlide + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span><button type="button" onClick={() => moveSlide(1)} aria-label="Next slide">→</button></div>
        </div>
      </section>

      <section className="section"><div className="container principal-feature">
        <div className="principal-feature__photo"><img src={site.principalPhoto || "/images/headteacher.png"} alt={"Portrait of " + site.principal + ", Principal"} loading="lazy" /></div>
        <div className="principal-feature__content"><p className="eyebrow eyebrow--gold">A MESSAGE FROM THE PRINCIPAL</p><h2>Welcome to a place where every learner matters.</h2><p>{site.principalMessage}</p><div className="principal-signature"><strong>{site.principal}</strong><span>{site.principalTitle}</span></div><Link className="button button--light" to="/principal">Read the principal's message</Link></div>
      </div></section>

      <section className="fact-strip" aria-label="School information"><div className="container fact-strip__grid">
        <div><span className="fact-strip__icon">⌖</span><span><small>LOCATION</small><strong>Katari–4, Udayapur</strong></span></div>
        <div><span className="fact-strip__icon">▤</span><span><small>LEARNING</small><strong>Nursery to Grade 12</strong></span></div>
        <div><span className="fact-strip__icon">✦</span><span><small>OUR APPROACH</small><strong>Knowledge & practical skills</strong></span></div>
      </div></section>

      <section className="section"><div className="container split-layout">
        <div className="image-frame image-frame--large"><img src={site.aboutImage || "/slideimages/arialview.png"} alt="Aerial view of Triveni Secondary School" loading="lazy" /><span className="image-frame__caption">Triveni Secondary School · Udayapur</span></div>
        <div className="split-layout__content"><p className="eyebrow eyebrow--green">ABOUT OUR SCHOOL</p><h2 className="display-heading">Education rooted in our community.</h2><p>{site.description} Located in Tallo Katari, our school serves learners through school-level and higher-secondary education.</p><Link className="text-link" to="/about">Learn more about our school <span>→</span></Link></div>
      </div></section>

      <section className="section section--soft"><div className="container">
        <SectionHeading eyebrow="LEARNING PATHWAYS" title="Explore our academic programs" description="Discover the different learning pathways available at Triveni Secondary School." />
        <div className="program-grid">{programs.slice(0, 3).map((program) => <article className="program-card" key={program.title}><span className="program-card__number">{program.icon}</span><span className="program-card__category">{program.category}</span><h3>{program.title}</h3><p className="program-card__classes">{program.classes}</p><p>{program.description}</p><Link to="/programs" className="text-link">Explore program <span>→</span></Link></article>)}</div>
        <div className="section-action"><Link className="button button--primary" to="/programs">View all academic programs</Link></div>
      </div></section>

      <section className="section section--soft"><div className="container">
        <SectionHeading eyebrow="SCHOOL UPDATES" title="Notices & announcements" description="Official information for students, parents and the school community." />
        {notices.length ? <div className="notice-preview">{notices.slice(0, 3).map((notice) => <article className="notice-row" key={notice.id || notice.title}><div><span className="notice-row__category">{notice.category || "Notice"}</span><h3>{notice.title}</h3><p>{notice.description}</p></div><time>{notice.date}</time></article>)}</div> : <div className="empty-state empty-state--compact"><span className="empty-state__icon">▤</span><h3>No new announcements</h3><p>There are no notices published at the moment. Please check again later or contact the school office.</p></div>}
        <div className="section-action"><Link className="text-link" to="/notices">Visit notice board <span>→</span></Link></div>
      </div></section>

      <section className="section"><div className="container">
        <SectionHeading eyebrow="CAMPUS MOMENTS" title="A glimpse of school life" description="Explore the spaces that support learning and discovery." />
        {newestAlbum ? <>
          <div className="split-layout__content"><p className="eyebrow eyebrow--green">{newestAlbum.category}</p><h3>{newestAlbum.title}</h3><p>{newestAlbum.description}</p></div>
          <div className="home-gallery">{newestAlbum.photos.slice(0, 3).map((photo) => <Link className="home-gallery__item" to="/gallery" key={photo.src}><img src={photo.src} alt={photo.alt} loading="lazy" /><span>{photo.title} <b>↗</b></span></Link>)}</div>
        </> : <p>New school moments will appear here when a gallery album is added.</p>}
        <div className="section-action"><Link className="text-link" to="/gallery">View all gallery albums <span>→</span></Link></div>
      </div></section>

      <section className="cta-band"><div className="container cta-band__inner"><div><p className="eyebrow eyebrow--gold">YOUR NEXT STEP STARTS HERE</p><h2>Become part of our learning community.</h2><p>Contact the school for current admission details and guidance.</p></div><Link className="button button--gold" to="/admissions">Admission information <span>↗</span></Link></div></section>
    </main>
  );
}
