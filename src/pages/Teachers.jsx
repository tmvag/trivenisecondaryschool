import { useMemo, useState } from "react";
import { teachers as defaultTeachers } from "../teachers.js";
import useCmsCollection from "../hooks/useCmsCollection.js";
import PageHero from "../components/PageHero.jsx";

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function TeacherCard({ teacher, featured = false }) {
  return (
    <article className={"teacher-card" + (featured ? " teacher-card--featured" : "")}>
      <a className="teacher-card__profile" href={"https://trivenimavi.edu.np/Profile/" + (teacher.profileId || "")} target="_blank" rel="noreferrer" aria-label={"View " + teacher.name + "'s profile"}>
        <div className="teacher-card__portrait">{(teacher.photo || teacher.imageUrl || teacher.image) ? <img src={teacher.photo || teacher.imageUrl || teacher.image} alt={teacher.name} loading="lazy" /> : <span aria-hidden="true">{initials(teacher.name)}</span>}</div>
        <span className="teacher-card__profile-link">View profile ↗</span>
      </a>
      <div className="teacher-card__body">
        {featured && <span className="teacher-card__featured-label">SCHOOL LEADERSHIP</span>}
        <span className="teacher-card__level">{teacher.level}</span>
        <h3>{teacher.name}</h3>
        <p className="teacher-card__designation">{teacher.designation}</p>
        <p className="teacher-card__location"><span aria-hidden="true">⌖</span>{teacher.location}</p>
        <div className="teacher-card__contacts">
          {teacher.phone && <a href={"tel:" + teacher.phone.replace(/[^\d+,]/g, "")}><span aria-hidden="true">☎</span>{teacher.phone}</a>}
          {teacher.email && <a href={"mailto:" + teacher.email}><span aria-hidden="true">✉</span>{teacher.email}</a>}
        </div>
      </div>
    </article>
  );
}

export default function Teachers() {
  const teachers = useCmsCollection("teachers", defaultTeachers);
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("All levels");
  const levels = useMemo(() => ["All levels", ...new Set(teachers.map((teacher) => teacher.level || teacher.classes).filter(Boolean))], [teachers]);
  const filteredTeachers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return teachers.filter((teacher) => {
      const matchesLevel = level === "All levels" || (teacher.level || teacher.classes) === level;
      const searchable = [teacher.name, teacher.level, teacher.designation, teacher.location, teacher.email, teacher.phone].filter(Boolean).join(" ").toLowerCase();
      return matchesLevel && (!query || searchable.includes(query));
    });
  }, [search, level]);
  const principal = filteredTeachers.find((teacher) => teacher.designation === "Principal");
  const otherTeachers = filteredTeachers.filter((teacher) => teacher.designation !== "Principal");
  return (
    <main id="main-content">
      <style>{`
        .teacher-directory { position:relative; margin-top:18px; }
        .teacher-directory__heading { position:relative; margin-bottom:26px; padding:24px 28px; overflow:hidden; border-radius:16px; background:#116b38; box-shadow:0 12px 28px rgba(17,107,56,.18); }
        .teacher-directory__heading:after { position:absolute; content:""; width:180px; height:180px; right:8%; top:-112px; border:24px solid rgba(255,255,255,.09); border-radius:50%; pointer-events:none; }
        .teacher-directory__heading .eyebrow { display:inline-flex; align-items:center; gap:9px; margin:0 0 7px; color:#d7f5df; letter-spacing:2px; }
        .teacher-directory__heading .eyebrow:before { content:""; width:23px; height:2px; background:#bce8c8; }
        .teacher-directory__heading h2 { position:relative; z-index:1; color:#fff; font-size:clamp(27px,3.5vw,38px); letter-spacing:-1px; }
        .teacher-directory .teacher-grid { gap:22px; }
        .teacher-directory .teacher-card { position:relative; isolation:isolate; grid-template-columns:116px minmax(0,1fr); min-height:190px; overflow:hidden; border:1px solid #0d6132; border-radius:16px; background:#14763f; box-shadow:0 7px 0 #0b552b,0 14px 28px rgba(7,65,31,.16); animation:facultyRise .65s both; transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s,filter .3s; }
        .teacher-directory .teacher-card:nth-child(3n+2) { animation-delay: .08s; }
        .teacher-directory .teacher-card:nth-child(3n) { animation-delay: .16s; }
        .teacher-directory .teacher-card:before { position:absolute; z-index:-1; content:""; width:145px; height:145px; right:-64px; top:-74px; border:18px solid rgba(255,255,255,.075); border-radius:50%; transition:transform .45s; }
        .teacher-directory .teacher-card:after { position:absolute; z-index:-1; content:"✦"; right:14px; bottom:7px; color:rgba(255,255,255,.12); font-size:48px; line-height:1; }
        .teacher-directory .teacher-card:hover { transform:translateY(-9px) scale(1.012); box-shadow:0 10px 0 #0b552b,0 24px 38px rgba(7,65,31,.25); filter:saturate(1.08); }
        .teacher-directory .teacher-card:hover:before { transform:scale(1.25) rotate(18deg); }
        .teacher-directory .teacher-card__profile { min-height:190px; padding:15px 8px; background:#0e6032; border-right:1px solid rgba(255,255,255,.13); }
        .teacher-directory .teacher-card__portrait { width:88px; height:104px; border:4px solid rgba(255,255,255,.95); border-radius:48% 48% 16px 16px; background:#c9e6d0; box-shadow:0 8px 20px rgba(0,0,0,.2); transition:transform .35s,box-shadow .35s; }
        .teacher-directory .teacher-card:hover .teacher-card__portrait { transform:translateY(-5px) rotate(-2deg) scale(1.04); box-shadow:0 13px 25px rgba(0,0,0,.28); }
        .teacher-directory .teacher-card__portrait>span { color:#105c31; }
        .teacher-directory .teacher-card__profile-link { padding:6px 10px; border:1px solid rgba(255,255,255,.22); border-radius:30px; color:#125b31; background:#effaf1; font-size:9px; box-shadow:0 4px 10px rgba(0,0,0,.12); transition:transform .2s; }
        .teacher-directory .teacher-card__profile-link:hover { transform:translateY(-2px); }
        .teacher-directory .teacher-card__body { position:relative; z-index:1; padding:18px 15px; background:transparent; }
        .teacher-directory .teacher-card__level { border:1px solid rgba(255,255,255,.25); color:#eaffed; background:rgba(255,255,255,.13); font-size:8px; }
        .teacher-directory .teacher-card__body h3 { margin:10px 0 5px; color:#fff; font-size:16px; line-height:1.25; }
        .teacher-directory .teacher-card__designation { color:#d0f3d8; font-size:10px; }
        .teacher-directory .teacher-card__location { color:#e0f2e4; }
        .teacher-directory .teacher-card__contacts a { color:#f1fff3; font-size:9px; }
        .teacher-directory .teacher-card__contacts a span { color:#b7ebc4; }
        .teacher-directory .teacher-card__contacts a:hover { color:#fff; text-decoration:underline; text-underline-offset:3px; }
        @keyframes facultyRise { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
        @media(max-width:700px) { .teacher-directory__heading { padding:21px 19px; } .teacher-directory .teacher-grid { gap:17px; } }
        @media(max-width:560px) { .teacher-directory .teacher-card { grid-template-columns:108px minmax(0,1fr); min-height:175px; } .teacher-directory .teacher-card__profile { min-height:175px; } .teacher-directory .teacher-card__portrait { width:80px; height:94px; } .teacher-directory .teacher-card__body { padding:15px 12px; } .teacher-directory .teacher-card__body h3 { font-size:14px; } }
        @media(prefers-reduced-motion:reduce) { .teacher-directory .teacher-card { animation:none; transition:none; } .teacher-directory .teacher-card:hover,.teacher-directory .teacher-card:hover .teacher-card__portrait { transform:none; } }
      `}</style>
      <PageHero eyebrow="OUR PEOPLE · OUR STRENGTH" title="Meet Our Teachers" description="Dedicated educators and staff members supporting learning, curiosity and the all-round development of our students." />
      <section className="section"><div className="container">
        <div className="teacher-intro"><div><p className="eyebrow eyebrow--green">THE TRIVENI TEAM</p><h2 className="display-heading">The people behind every lesson.</h2><p>Explore our teaching team by name, designation or teaching level. Contact details are shown where they have been provided.</p></div><div className="teacher-count"><strong>{teachers.length}</strong><span>Listed teachers & staff</span></div></div>
        <div className="teacher-tools"><label className="teacher-search"><span aria-hidden="true">⌕</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by teacher, level, phone or email..." aria-label="Search teachers" /></label><label className="teacher-filter"><span>Teaching level</span><select value={level} onChange={(event) => setLevel(event.target.value)} aria-label="Filter by teaching level">{levels.map((item) => <option key={item}>{item}</option>)}</select></label></div>
        <p className="teacher-results" aria-live="polite">Showing <strong>{filteredTeachers.length}</strong> of {teachers.length} people</p>
        {filteredTeachers.length ? <>
          {principal && <section className="teacher-featured" aria-label="Principal"><div className="teacher-featured__heading"><span>01</span><div><p className="eyebrow">LEADERSHIP</p><h2>Our Principal</h2></div></div><TeacherCard teacher={principal} featured /></section>}
          {otherTeachers.length > 0 && <section className="teacher-directory" aria-label="Teaching staff"><div className="teacher-directory__heading"><span className="eyebrow eyebrow--green">OUR EDUCATORS</span><h2>Teaching Faculty</h2></div><div className="teacher-grid">{otherTeachers.map((teacher) => <TeacherCard key={teacher.profileId} teacher={teacher} />)}</div></section>}
        </> : <div className="empty-state"><span className="empty-state__icon">⌕</span><h2>No matching teachers found</h2><p>Try a different name, phone number or teaching level.</p><button className="button button--primary" type="button" onClick={() => { setSearch(""); setLevel("All levels"); }}>Clear filters</button></div>}
        <p className="teacher-note">Staff details are published from the information supplied to the school website. Please contact the school office to report corrections or updates.</p>
      </div></section>
    </main>
  );
}
