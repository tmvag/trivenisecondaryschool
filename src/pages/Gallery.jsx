import { useEffect, useState } from "react";
import PageHero from "../components/PageHero.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import { galleryImages } from "../data.js";

export default function Gallery() {
  const [selectedImage, setSelectedImage] = useState(null);
  useEffect(() => {
    if (!selectedImage) return undefined;
    const closeOnEscape = (event) => { if (event.key === "Escape") setSelectedImage(null); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedImage]);
  return (
    <main id="main-content">
      <PageHero eyebrow="LIFE AT TRIVENI" title="School gallery" description="A visual glimpse of the campus and learning spaces at Triveni Secondary School." />
      <section className="section"><div className="container">
        <SectionHeading eyebrow="CAMPUS & LEARNING" title="Moments and spaces" description="Select an image to view it in a larger preview." />
        <div className="gallery-grid">{galleryImages.map((image) => <button className="gallery-card" type="button" key={image.src} onClick={() => setSelectedImage(image)}><span className={image.contain ? "gallery-card__image gallery-card__image--contain" : "gallery-card__image"}><img src={image.src} alt={image.alt} loading="lazy" /><span className="gallery-card__zoom" aria-hidden="true">＋</span></span><span className="gallery-card__caption"><strong>{image.title}</strong><small>View image ↗</small></span></button>)}</div>
      </div></section>
      {selectedImage && <div className="lightbox" role="dialog" aria-modal="true" aria-label={selectedImage.title} onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedImage(null); }}><button className="lightbox__close" type="button" onClick={() => setSelectedImage(null)} aria-label="Close image preview">×</button><figure><img src={selectedImage.src} alt={selectedImage.alt} /><figcaption>{selectedImage.title}</figcaption></figure></div>}
    </main>
  );
}
