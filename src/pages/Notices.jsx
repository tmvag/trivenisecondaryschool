import { useMemo, useState } from "react";
import PageHero from "../components/PageHero.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import { notices } from "../data.js";

export default function Notices() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => ["All", ...new Set(notices.map((notice) => notice.category).filter(Boolean))], []);
  const filteredNotices = notices.filter((notice) => {
    const matchesSearch = (notice.title + " " + (notice.description || "")).toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (category === "All" || notice.category === category);
  });
  return (
    <main id="main-content">
      <PageHero eyebrow="OFFICIAL INFORMATION" title="Notice board" description="Announcements and updates for students, parents, guardians and the school community." />
      <section className="section"><div className="container">
        <SectionHeading eyebrow="STAY INFORMED" title="Latest notices" description="Use the search box to find a school announcement." />
        <div className="notice-tools">
          <label className="search-field"><span aria-hidden="true">⌕</span><span className="sr-only">Search notices</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search notices..." /></label>
          <label className="filter-field"><span className="sr-only">Filter notices by category</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item} value={item}>{item === "All" ? "All categories" : item}</option>)}</select></label>
        </div>
        {filteredNotices.length ? <div className="notice-board">{filteredNotices.map((notice) => <article className="notice-row" key={notice.id || notice.title}><div><span className="notice-row__category">{notice.category || "Notice"}</span><h2>{notice.title}</h2><p>{notice.description}</p></div><time>{notice.date}</time>{notice.file && <a className="text-link" href={notice.file} target="_blank" rel="noreferrer">Open attachment ↗</a>}</article>)}</div> :
          <div className="empty-state"><span className="empty-state__icon">▤</span><h2>{search || category !== "All" ? "No matching notices" : "No notices published yet"}</h2><p>{search || category !== "All" ? "Try a different search term or category." : "Official school announcements will appear here when they are published."}</p>{(search || category !== "All") && <button className="button button--primary" type="button" onClick={() => { setSearch(""); setCategory("All"); }}>Clear filters</button>}</div>}
      </div></section>
    </main>
  );
}
