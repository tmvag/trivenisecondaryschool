import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import { notices as defaultNotices } from "../data.js";
import useCmsCollection from "../hooks/useCmsCollection.js";
import "./Notices.css";

export default function Notices() {
  const notices = useCmsCollection("notices", defaultNotices);\n  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => ["All", ...new Set(notices.map((notice) => notice.category).filter(Boolean))], [notices]);
  const filteredNotices = notices.filter((notice) => (notice.title + " " + (notice.description || "")).toLowerCase().includes(search.toLowerCase()) && (category === "All" || notice.category === category));
  return <main id="main-content">
    <PageHero eyebrow="OFFICIAL INFORMATION" title="Notice board" description="Announcements and updates for students, parents, guardians and the school community." />
    <section className="section"><div className="container">
      <SectionHeading eyebrow="STAY INFORMED" title="Latest notices" description="Every notice includes its publication date and a dedicated page for the complete announcement and attachments." />
      <div className="notice-tools">
        <label className="search-field"><span aria-hidden="true">⌕</span><span className="sr-only">Search notices</span><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search notices..." /></label>
        <label className="filter-field"><span className="sr-only">Filter notices by category</span><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(item=><option key={item} value={item}>{item==="All"?"All categories":item}</option>)}</select></label>
      </div>
      {filteredNotices.length ? <div className="notice-board">{filteredNotices.map(notice=><article className="notice-row notice-row--updated" key={notice.id||notice.title}>
        <div className="notice-row__main"><span className="notice-row__category">{notice.category||"Notice"}</span><h2>{notice.title}</h2><p>{notice.description}</p><Link className="notice-read-more" to={"/notices/"+encodeURIComponent(String(notice.id||notice.slug||notice.title))}>Read more <span>→</span></Link></div>
        <time className="notice-date" dateTime={notice.isoDate||undefined}><span>▦</span>{notice.date||notice.isoDate||"Date not provided"}</time>
      </article>)}</div> : <div className="empty-state"><span className="empty-state__icon">▤</span><h2>{search||category!=="All"?"No matching notices":"No notices published yet"}</h2><p>{search||category!=="All"?"Try a different search term or category.":"Official school announcements will appear here when they are published."}</p>{(search||category!=="All")&&<button className="button button--primary" onClick={()=>{setSearch("");setCategory("All");}}>Clear filters</button>}</div>}
    </div></section>
  </main>;
}
