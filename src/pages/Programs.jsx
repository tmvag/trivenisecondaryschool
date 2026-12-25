import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import { faculties as defaultFaculties } from "../facultyData.js";
import useCmsCollection from "../hooks/useCmsCollection.js";

export default function Programs() {
  const faculties = useCmsCollection("programs", defaultFaculties);
  return (
    <main id="main-content">
      <PageHero eyebrow="ACADEMIC OPPORTUNITIES" title="Academic programs and faculties" description="Explore the learning pathways at Triveni Secondary School, with dedicated pages for subjects, curriculum, practical work and learning activities." />
      <section className="section"><div className="container">
        <SectionHeading eyebrow="FIND YOUR PATHWAY" title="Explore our faculties" description="Select a faculty to explore its subject areas, curriculum overview, practical activities, learning opportunities and gallery." />
        <div className="program-grid program-grid--all faculty-directory">{faculties.map((faculty) => <article className="program-card program-card--large faculty-card" key={faculty.slug || faculty.id}><span className="program-card__number">{faculty.icon}</span><span className="program-card__category">{faculty.category}</span><h2>{faculty.title}</h2><p className="program-card__classes">{faculty.level || faculty.classes}</p><p>{faculty.intro || faculty.description}</p><Link className="text-link" to={"/faculties/" + (faculty.slug || faculty.id)}>Explore faculty <span>→</span></Link></article>)}</div>
      </div></section>
      <section className="cta-band"><div className="container cta-band__inner"><div><p className="eyebrow eyebrow--gold">NEED MORE INFORMATION?</p><h2>Choose a learning pathway with confidence.</h2><p>Contact the school office for the latest official subject combinations, admission details and curriculum information.</p></div><Link className="button button--gold" to="/contact">Contact the school ↗</Link></div></section>
    </main>
  );
}
