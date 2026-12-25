import PageHero from "../components/PageHero.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import { school } from "../data.js";
import useCmsCollection from "../hooks/useCmsCollection.js";

export default function Documents() {
  const documents = useCmsCollection("documents", []);
  return <main id="main-content">
    <PageHero eyebrow="SCHOOL RESOURCES" title="Documents & downloads" description="Access school circulars, forms, notices and other downloadable resources." />
    <section className="section"><div className="container">
      <SectionHeading eyebrow="RESOURCE CENTRE" title="Official school documents" description="Download the latest documents shared by Triveni Secondary School." />
      {documents.length ? <div className="program-grid">{documents.map(item=><article className="program-card" key={item.id}><span className="program-card__number">↓</span><span className="program-card__category">{item.category||"SCHOOL DOCUMENT"}</span><h2>{item.title||item.fileName||"Download document"}</h2><p>{item.description||"Official school resource."}</p><a className="text-link" href={item.fileUrl||item.url} target="_blank" rel="noreferrer" download>Download file ↗</a></article>)}</div> : <div className="empty-state"><span className="empty-state__icon">▤</span><h2>No documents published yet</h2><p>School forms and downloadable resources will appear here when uploaded by the administration.</p><a className="text-link" href={school.phoneLink}>Contact the school office →</a></div>}
    </div></section>
  </main>;
}
