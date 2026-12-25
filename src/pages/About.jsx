import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import { school } from "../data.js";
import useCmsCollection from "../hooks/useCmsCollection.js";

export default function About() {
  const site = useCmsCollection("siteSettings", [school])[0] || school;
  return (
    <main id="main-content">
      <PageHero eyebrow="GET TO KNOW US" title="About our school" description="A community school focused on learning, opportunity and the development of every student." />
      <section className="section"><div className="container split-layout">
        <div className="image-frame image-frame--large"><img src={site.aboutImage || "/slideimages/arialview.png"} alt="Triveni Secondary School campus" /></div>
        <div className="split-layout__content"><p className="eyebrow eyebrow--green">OUR SCHOOL</p><h2 className="display-heading">Learning connected to community and opportunity.</h2><p>{site.name} is a community school located in {site.address}. The school serves learners through school-level and higher-secondary education.</p><p>We aim to create a supportive environment where students develop academic understanding, practical abilities, confidence and a sense of responsibility.</p><Link className="text-link" to="/programs">Explore academic programs <span>→</span></Link></div>
      </div></section>
      <section className="section section--soft"><div className="container">
        <SectionHeading eyebrow="WHAT GUIDES US" title="Our educational approach" description="The principles that shape the learning experience and school community." />
        <div className="value-grid">
          <article className="value-card"><span>01</span><h3>Quality learning</h3><p>Encouraging curiosity, understanding and a strong foundation in core subjects.</p></article>
          <article className="value-card"><span>02</span><h3>Practical knowledge</h3><p>Connecting concepts with skills and applications students can use beyond the classroom.</p></article>
          <article className="value-card"><span>03</span><h3>Student development</h3><p>Supporting confidence, discipline, creativity and responsible participation in the community.</p></article>
          <article className="value-card"><span>04</span><h3>Community partnership</h3><p>Recognising the role of families and the community in supporting student learning.</p></article>
        </div>
      </div></section>
      <section className="section"><div className="container about-details">
        <div><p className="eyebrow eyebrow--green">SCHOOL INFORMATION</p><h2 className="display-heading">A school serving its community.</h2><p>For official information about enrolment, programs, school records and current activities, please contact the school office.</p><Link className="button button--primary" to="/contact">Contact the school</Link></div>
        <dl className="info-list"><div><dt>School name</dt><dd>{site.name}</dd></div><div><dt>School code</dt><dd>{site.schoolCode}</dd></div><div><dt>Location</dt><dd>{site.shortAddress}</dd></div><div><dt>Principal</dt><dd>{site.principal}</dd></div></dl>
      </div></section>
    </main>
  );
}
