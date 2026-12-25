import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import { school } from "../data.js";
import useCmsCollection from "../hooks/useCmsCollection.js";

export default function Admissions() {
  const site = useCmsCollection("siteSettings", [school])[0] || school;
  const admission = useCmsCollection("admissions", [])[0];
  return (
    <main id="main-content">
      <PageHero eyebrow="JOIN OUR COMMUNITY" title="Admissions" description="Take the next step in your learning journey at Triveni Secondary School." />
      <section className="section"><div className="container split-layout">
        <div className="split-layout__content"><p className="eyebrow eyebrow--green">ADMISSION ENQUIRIES</p><h2 className="display-heading">Start your journey with Triveni.</h2><p>We welcome enquiries from students and families interested in joining our school. For current vacancies, eligibility, subject combinations, fees and application procedures, please contact the school office directly.</p><p>Our team can help you identify the appropriate grade or academic program and explain the next steps.</p><a className="button button--primary" href={site.phoneLink}>Call the school office</a></div>
        <div className="image-frame image-frame--large"><img src={admission?.imageUrl || site.admissionsImage || "/images/classroom.jpg"} alt="Classroom learning environment" /></div>
      </div></section>
      <section className="section section--soft"><div className="container">
        <SectionHeading eyebrow="HOW TO GET STARTED" title="Admission enquiry steps" description="A simple guide to preparing for an admission enquiry. Confirm the official process with the school office." />
        <div className="steps-grid"><article className="step-card"><span>01</span><h3>Contact the school</h3><p>Ask about available grades and programs by calling or visiting the school office.</p></article><article className="step-card"><span>02</span><h3>Discuss eligibility</h3><p>Confirm entry requirements, subject options and any applicable procedures.</p></article><article className="step-card"><span>03</span><h3>Prepare documents</h3><p>Ask which academic records and identification documents are required.</p></article><article className="step-card"><span>04</span><h3>Complete enrolment</h3><p>Follow the school’s instructions for forms, verification and confirmation.</p></article></div>
      </div></section>
      <section className="section admission-form-section" id="admission-form"><div className="container">
        <SectionHeading eyebrow="ONLINE APPLICATION" title="Admission application form" description="Complete the official online form below to submit an admission enquiry for your child. Please provide accurate information in each section." />
        <div className="admission-form-shell">
          <div className="admission-form-shell__header">
            <span className="admission-form-shell__icon" aria-hidden="true">✦</span>
            <div><p className="eyebrow eyebrow--green">TRIVENI SECONDARY SCHOOL</p><h2>Student admission form</h2><p>Online application · Submitted securely through Google Forms</p></div>
          </div>
          <div className="admission-form-shell__frame">
            <iframe title="Triveni Secondary School online admission application form" src={admission?.formUrl ? admission.formUrl + (admission.formUrl.includes("?") ? "&" : "?") + "embedded=true" : "https://docs.google.com/forms/d/e/1FAIpQLSdHnC3jHeW9tSNjaiDG7zDlrg3Kos2ECnb_7nGa-kqWn39m8Q/viewform?embedded=true"} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
          </div>
          <div className="admission-form-shell__footer"><span>✧ Please review your answers before submitting.</span><a href={admission?.formUrl || "https://docs.google.com/forms/d/e/1FAIpQLSdHnC3jHeW9tSNjaiDG7zDlrg3Kos2ECnb_7nGa-kqWn39m8Q/viewform"} target="_blank" rel="noreferrer">Open form in a new tab ↗</a></div>
        </div>
      </div></section>
      <section className="section"><div className="container admission-note"><div><p className="eyebrow eyebrow--green">NEED HELP?</p><h2>Speak with the school office.</h2><p>Admission dates, fees and required documents can change. Please verify the latest information directly with the school.</p></div><div className="admission-note__actions"><a className="button button--primary" href={site.phoneLink}>Call {site.phone}</a><Link className="button button--secondary" to="/contact">Contact details</Link></div></div></section>
    </main>
  );
}
