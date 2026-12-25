import { useEffect, useState } from "react";
import PageHero from "../components/PageHero.jsx";
import SectionHeading from "../components/SectionHeading.jsx";

// Add new albums here. Put each uploaded photo in /public/images and add its
// public path to the album's photos array.
const albums = [
  {
    id: "school-events",
    category: "EVENTS & ACTIVITIES",
    title: "School Events & Activities",
    description: "Shared moments from school gatherings, assemblies and community life.",
    photos: [
      { src: "/slideimages/assembly.png", alt: "Students gathered for a school assembly", title: "School Assembly" },
      { src: "/slideimages/mala.png", alt: "School community and cultural moment", title: "School Community" }
    ]
  },
  {
    id: "academic-programs",
    category: "PROGRAMS & LEARNING",
    title: "Academic Programs",
    description: "A look inside the learning spaces and academic environment supporting our students.",
    photos: [
      { src: "/images/classroom.jpg", alt: "Classroom learning environment", title: "Classroom Learning" },
      { src: "/images/library.jpg", alt: "School library and reading space", title: "Library & Reading" }
    ]
  },
  {
    id: "campus",
    category: "CAMPUS & FACILITIES",
    title: "Our Campus",
    description: "Explore the school grounds, campus setting and spaces where learning happens.",
    photos: [
      { src: "/images/campus.jpg", alt: "Triveni Secondary School campus", title: "School Campus" },
      { src: "/slideimages/gate.png", alt: "Entrance to the school campus", title: "School Entrance" },
      { src: "/slideimages/arialview.png", alt: "Aerial view of the school", title: "Campus Overview" }
    ]
  }
];

function AlbumCard({ album, onOpen }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (album.photos.length < 2) return undefined;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % album.photos.length), 3200);
    return () => window.clearInterval(timer);
  }, [album.photos.length]);
  const photo = album.photos[active];
  return (
    <button className="album-card" type="button" onClick={() => onOpen(album, active)} aria-label={`Open ${album.title} photo album`}>
      <span className="album-card__visual">
        <img src={photo.src} alt={photo.alt} loading="lazy" />
        <span className="album-card__count">{album.photos.length} PHOTOS</span>
        <span className="album-card__arrow" aria-hidden="true">↗</span>
        <span className="album-card__dots" aria-hidden="true">{album.photos.map((item, index) => <i key={item.src} className={index === active ? "is-active" : ""} />)}</span>
      </span>
      <span className="album-card__content">
        <span className="album-card__category">{album.category}</span>
        <strong>{album.title}</strong>
        <span className="album-card__description">{album.description}</span>
        <span className="album-card__link">Explore album <b aria-hidden="true">→</b></span>
      </span>
    </button>
  );
}

export default function Gallery() {
  const [viewer, setViewer] = useState(null);
  const [touchStart, setTouchStart] = useState(null);
  const currentPhoto = viewer ? viewer.album.photos[viewer.index] : null;
  const move = (direction) => setViewer((current) => current ? ({
    ...current,
    index: (current.index + direction + current.album.photos.length) % current.album.photos.length
  }) : current);

  useEffect(() => {
    if (!viewer) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setViewer(null);
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [viewer]);

  return (
    <main id="main-content">
      <PageHero eyebrow="LIFE AT TRIVENI" title="School gallery" description="Explore school events, academic programs and campus life through photo albums." />
      <section className="section gallery-albums-section"><div className="container">
        <SectionHeading eyebrow="EXPLORE OUR MOMENTS" title="Stories in every photograph" description="Browse photo collections by event, program and school space. Open any album to view its photos, swipe through the collection or use the arrows." />
        <div className="album-grid">{albums.map((album) => <AlbumCard key={album.id} album={album} onOpen={(selected, index) => setViewer({ album: selected, index })} />)}</div>
      </div></section>
      {viewer && currentPhoto && <div className="album-viewer" role="dialog" aria-modal="true" aria-label={viewer.album.title} onMouseDown={(event) => { if (event.target === event.currentTarget) setViewer(null); }}>
        <div className="album-viewer__panel">
          <div className="album-viewer__top"><div><span>{viewer.album.category}</span><strong>{viewer.album.title}</strong></div><button type="button" onClick={() => setViewer(null)} aria-label="Close photo album">×</button></div>
          <div className="album-viewer__stage" onTouchStart={(event) => setTouchStart(event.touches[0].clientX)} onTouchEnd={(event) => { if (touchStart === null) return; const delta = event.changedTouches[0].clientX - touchStart; if (Math.abs(delta) > 45) move(delta < 0 ? 1 : -1); setTouchStart(null); }}>
            <img src={currentPhoto.src} alt={currentPhoto.alt} />
            {viewer.album.photos.length > 1 && <><button className="album-viewer__nav album-viewer__nav--prev" type="button" onClick={() => move(-1)} aria-label="Previous photo">‹</button><button className="album-viewer__nav album-viewer__nav--next" type="button" onClick={() => move(1)} aria-label="Next photo">›</button></>}
          </div>
          <div className="album-viewer__bottom"><div><strong>{currentPhoto.title}</strong><span>{viewer.index + 1} / {viewer.album.photos.length}</span></div><div className="album-viewer__thumbs">{viewer.album.photos.map((photo, index) => <button type="button" key={photo.src} className={index === viewer.index ? "is-active" : ""} onClick={() => setViewer({ ...viewer, index })} aria-label={`View photo ${index + 1}: ${photo.title}`}><img src={photo.src} alt="" /></button>)}</div></div>
        </div>
      </div>}
    </main>
  );
}
