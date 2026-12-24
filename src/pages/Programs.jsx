import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import { programs } from "../data.js";

export default function Programs() {
  return (
    <main id="main-content">
      <PageHero eyebrow="ACADEMIC OPPORTUNITIES" title="Academic programs" description="Explore the school-level, technical and higher-secondary learning pathways at Triveni Secondary School." />
      <section className="section"><div className="container">
        <SectionHeading eyebrow="FIND YOUR PATHWAY" title="Programs and faculties" description="Program availability, subject combinations and admission requirements may vary. Contact the school for the latest official details." />
        <div className="program-grid program-grid--all">{programs.map((program) => <article className="program-card program-card--large" key={program.title}><span className="program-card__number">{program.icon}</span><span className="program-card__category">{program.category}</span><h2>{program.title}</h2><p className="program-card__classes">{program.classes}</p><p>{program.description}</p><Link className="text-link" to="/admissions">Ask about admission <span>→</span></Link></article>)}</div>
      </div></section>
      <section className="cta-band"><div className="container cta-band__inner"><div><p className="eyebrow eyebrow--gold">NEED MORE INFORMATION?</p><h2>Let us help you choose a learning pathway.</h2><p>Contact the school office for current program details and subject combinations.</p></div><Link className="button button--gold" to="/contact">Contact the school ↗</Link></div></section>
    </main>
  );
}
