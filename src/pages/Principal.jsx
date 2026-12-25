import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { school } from "../data.js";
import useCmsCollection from "../hooks/useCmsCollection.js";

export default function Principal() {
  const site = useCmsCollection("siteSettings", [school])[0] || school;
  return (
    <main id="main-content">
      <PageHero eyebrow="SCHOOL LEADERSHIP" title="Message from the principal" description="A welcome message to students, parents, teachers and the wider school community." />
      <section className="section"><div className="container principal-page">
        <div className="principal-page__portrait"><img src={site.principalPhoto || "/images/headteacher.png"} alt={"Portrait of " + site.principal + ", Principal of Triveni Secondary School"} /><div><strong>{site.principal}</strong><span>{site.principalTitle}</span></div></div>
        <article className="principal-message"><p className="eyebrow eyebrow--green">A MESSAGE TO OUR COMMUNITY</p><h2>Dear students, parents and well-wishers,</h2><p>{site.principalMessage}</p><p>Education is a shared responsibility. The cooperation of students, families, teachers and the community helps create a positive environment for learning and growth.</p><p>Thank you for being part of the Triveni Secondary School community.</p><div className="principal-signature principal-signature--dark"><strong>{site.principal}</strong><span>{site.principalTitle}, {site.name}</span></div><Link className="text-link" to="/contact">Contact the school <span>→</span></Link></article>
      </div></section>
    </main>
  );
}
