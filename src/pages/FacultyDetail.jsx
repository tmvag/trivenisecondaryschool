import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import "./FacultyDetail.css";
import PageHero from "../components/PageHero.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import { faculties as defaultFaculties, facultyPhotoFallbacks } from "../facultyData.js";
import useCmsCollection from "../hooks/useCmsCollection.js";
import { firebaseReady } from "../firebase.js";

export default function FacultyDetail() {
  const faculties = useCmsCollection("programs", defaultFaculties);
  const { slug } = useParams();
  const [cmsWaiting, setCmsWaiting] = useState(firebaseReady);
  useEffect(() => { if(!firebaseReady)return undefined; const timer=window.setTimeout(()=>setCmsWaiting(false),1800); return ()=>window.clearTimeout(timer); }, []);
  const faculty = faculties.find((item) => item.slug === slug);
  if (!faculty && cmsWaiting) return <main id="main-content" className="section container">Loading faculty…</main>;
  if (!faculty) return <Navigate to="/programs" replace />;

  return (
    <main id="main-content">
      <PageHero eyebrow={faculty.category} title={faculty.title} description={faculty.intro} />
      <section className="section"><div className="container faculty-detail">
        <div className="faculty-detail__intro">
          <div><p className="eyebrow eyebrow--green">ABOUT THIS FACULTY</p><h2 className="display-heading">Learn with purpose. Build practical skills.</h2><p>{faculty.intro}</p><span className="faculty-level">{faculty.level}</span></div>
          <div className="faculty-detail__quick"><span className="faculty-detail__icon">{faculty.icon}</span><strong>{faculty.shortTitle}</strong><small>{faculty.level}</small><Link className="button button--primary" to="/contact">Enquire about admission ↗</Link></div>
        </div>
        <section className="faculty-section"><SectionHeading eyebrow="LEARNING GOALS" title="What students develop" /><div className="faculty-points">{(faculty.objectives || []).map((item) => <article className="faculty-point" key={item}><span>✓</span><p>{item}</p></article>)}</div></section>
        <section className="faculty-section"><SectionHeading eyebrow="SUBJECT GUIDE" title="Subjects and curriculum" description="Explore the main learning areas and examples of the knowledge and skills developed in each subject." /><div className="faculty-subjects">{(faculty.subjects || []).map((subject, index) => <article className="faculty-subject" key={subject.name}><div className="faculty-subject__number">{String(index + 1).padStart(2, "0")}</div><div className="faculty-subject__content"><h3>{subject.name}</h3><h4>Curriculum overview</h4><p>{subject.curriculum}</p><h4>Practical work and activities</h4><ul>{(subject.practical || []).map((activity) => <li key={activity}>{activity}</li>)}</ul></div></article>)}</div></section>
        <section className="faculty-section"><SectionHeading eyebrow="LEARNING BEYOND THE CLASSROOM" title="Practical learning and activities" description="Practical opportunities that can connect classroom concepts with hands-on experience." /><div className="faculty-practical-grid">{(faculty.practicalAreas || []).map((item, index) => <article className="faculty-practical" key={item}><span>{String(index + 1).padStart(2, "0")}</span><h3>{item}</h3></article>)}</div></section>
        <section className="faculty-section"><SectionHeading eyebrow="FUTURE PATHWAYS" title="Where can this faculty lead?" /><div className="faculty-careers">{(faculty.careers || []).map((item) => <span key={item}>↗ {item}</span>)}</div></section>
        <section className="faculty-section"><SectionHeading eyebrow="FACULTY GALLERY" title="Learning spaces and activities" description="These are current school image references. Replace or extend them with verified photographs of this faculty's classes, teachers, laboratory, fieldwork and student projects." /><div className="faculty-gallery">{facultyPhotoFallbacks.map((photo) => <figure key={photo.src}><img src={photo.src} alt={photo.alt} loading="lazy" /><figcaption>{photo.alt}</figcaption></figure>)}</div></section>
        <p className="faculty-disclaimer"><strong>Curriculum verification:</strong> {faculty.note}</p>
        <div className="faculty-bottom-nav"><Link className="text-link" to="/programs">← Back to all faculties</Link><Link className="button button--primary" to="/contact">Contact the school ↗</Link></div>
      </div></section>
    </main>
  );
}
