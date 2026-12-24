import { useMemo, useState } from "react";
import { teachers } from "../teachers.js";
import PageHero from "../components/PageHero.jsx";

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

export default function Teachers() {
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("All levels");

  const levels = useMemo(() => ["All levels", ...new Set(teachers.map((teacher) => teacher.level))], []);
  const filteredTeachers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return teachers.filter((teacher) => {
      const matchesLevel = level === "All levels" || teacher.level === level;
      const searchable = [teacher.name, teacher.level, teacher.location, teacher.email, teacher.phone].filter(Boolean).join(" ").toLowerCase();
      return matchesLevel && (!query || searchable.includes(query));
    });
  }, [search, level]);

  return (
    <main id="main-content">
      <PageHero eyebrow="OUR PEOPLE · OUR STRENGTH" title="Meet Our Teachers" description="Dedicated educators and staff members supporting learning, curiosity and the all-round development of our students." />
      <section className="section">
        <div className="container">
          <div className="teacher-intro">
            <div><p className="eyebrow eyebrow--green">THE TRIVENI TEAM</p><h2 className="display-heading">The people behind every lesson.</h2><p>Explore our teaching team by name, designation or teaching level. Contact details are shown where they have been provided.</p></div>
            <div className="teacher-count"><strong>{teachers.length}</strong><span>Listed teachers & staff</span></div>
          </div>
          <div className="teacher-tools">
            <label className="teacher-search"><span aria-hidden="true">⌕</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by teacher, level, phone or email..." aria-label="Search teachers" /></label>
            <label className="teacher-filter"><span>Teaching level</span><select value={level} onChange={(event) => setLevel(event.target.value)} aria-label="Filter by teaching level">{levels.map((item) => <option key={item}>{item}</option>)}</select></label>
          </div>
          <p className="teacher-results" aria-live="polite">Showing <strong>{filteredTeachers.length}</strong> of {teachers.length} people</p>
          {filteredTeachers.length ? (
            <div className="teacher-grid">
              {filteredTeachers.map((teacher) => (
                <article className="teacher-card" key={teacher.profileId}>
                  <a className="teacher-card__profile" href={`https://trivenimavi.edu.np/Profile/${teacher.profileId}`} target="_blank" rel="noreferrer" aria-label={`View ${teacher.name}'s profile`}>
                    <div className="teacher-card__portrait">
                      {teacher.photo ? <img src={teacher.photo} alt={teacher.name} loading="lazy" /> : <span aria-hidden="true">{initials(teacher.name)}</span>}
                    </div>
                    <span className="teacher-card__profile-link">View profile ↗</span>
                  </a>
                  <div className="teacher-card__body">
                    <span className="teacher-card__level">{teacher.level}</span>
                    <h3>{teacher.name}</h3>
                    <p className="teacher-card__designation">{teacher.designation}</p>
                    <p className="teacher-card__location"><span aria-hidden="true">⌖</span>{teacher.location}</p>
                    <div className="teacher-card__contacts">
                      {teacher.phone && <a href={`tel:${teacher.phone.replace(/[^\d+,]/g, "")}`}><span aria-hidden="true">☎</span>{teacher.phone}</a>}
                      {teacher.email && <a href={`mailto:${teacher.email}`}><span aria-hidden="true">✉</span>{teacher.email}</a>}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : <div className="empty-state"><span className="empty-state__icon">⌕</span><h2>No matching teachers found</h2><p>Try a different name, phone number or teaching level.</p><button className="button button--primary" type="button" onClick={() => { setSearch(""); setLevel("All levels"); }}>Clear filters</button></div>}
          <p className="teacher-note">Staff details are published from the information supplied to the school website. Please contact the school office to report corrections or updates.</p>
        </div>
      </section>
    </main>
  );
}
