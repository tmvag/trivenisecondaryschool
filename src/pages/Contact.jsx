import { useState } from "react";
import { Link } from "react-router-dom";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db, firebaseReady } from "../firebase.js";
import PageHero from "../components/PageHero.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import { school } from "../data.js";
import useCmsCollection from "../hooks/useCmsCollection.js";

export default function Contact() {
  const site = useCmsCollection("siteSettings", [school])[0] || school;
  const [form,setForm] = useState({name:"",email:"",phone:"",message:""});
  const [sending,setSending] = useState(false);
  const [formMessage,setFormMessage] = useState("");
  async function submitEnquiry(event) {
    event.preventDefault();
    if(!firebaseReady){setFormMessage("Online enquiries are not configured yet. Please call the school office.");return;}
    setSending(true);setFormMessage("");
    try { await addDoc(collection(db,"messages"),{...form,status:"new",createdAt:serverTimestamp()});setForm({name:"",email:"",phone:"",message:""});setFormMessage("Thank you. Your enquiry has been sent to the school office."); }
    catch(error){setFormMessage("Your message could not be sent. Please contact the school office by phone.");}
    finally{setSending(false);}
  }
  return (
    <main id="main-content">
      <PageHero eyebrow="WE WOULD LOVE TO HEAR FROM YOU" title="Contact us" description="Get in touch for information about admissions, academic programs and school services." />
      <section className="section"><div className="container">
        <SectionHeading eyebrow="SCHOOL OFFICE" title="How can we help?" description="Students, parents, guardians and community members are welcome to contact the school." />
        <div className="contact-grid">
          <article className="contact-card"><span className="contact-card__icon">⌖</span><h2>Visit us</h2><p>{site.address}</p><a href={site.mapUrl} target="_blank" rel="noreferrer" className="text-link">Open Google Maps ↗</a></article>
          <article className="contact-card"><span className="contact-card__icon">☎</span><h2>Call the office</h2><p>For enquiries and current school information.</p><a href={site.phoneLink} className="text-link">{site.phone} ↗</a></article>
          <article className="contact-card"><span className="contact-card__icon">▣</span><h2>School details</h2><p>School code: {site.schoolCode}</p><Link to="/about" className="text-link">About the school →</Link></article>
        </div>
      </div></section>
      <section className="section section--soft"><div className="container contact-enquiry"><div><p className="eyebrow eyebrow--green">SEND A MESSAGE</p><h2 className="display-heading">Write to the school office.</h2><p>Send an enquiry about admissions, programs or school information. The administration team can review your message in the secure admin panel.</p></div><form className="contact-message-form" onSubmit={submitEnquiry}><label>Your name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} maxLength={100}/></label><label>Email address<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} maxLength={160}/></label><label>Phone (optional)<input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} maxLength={40}/></label><label className="wide">Your message<textarea required rows={5} value={form.message} onChange={e=>setForm({...form,message:e.target.value})} maxLength={3000}/></label><button className="button button--primary" disabled={sending}>{sending?"Sending…":"Send enquiry ↗"}</button>{formMessage&&<p role="status">{formMessage}</p>}</form></div></section>
      <section className="section section--soft"><div className="container contact-location">
        <div><p className="eyebrow eyebrow--green">FIND OUR SCHOOL</p><h2 className="display-heading">Triveni Secondary School</h2><p>{site.address}</p><a className="button button--primary" href={site.mapUrl} target="_blank" rel="noreferrer">Get directions ↗</a></div>
        <div className="map-panel"><span className="map-panel__pin">⌖</span><strong>Triveni Secondary School</strong><span>{site.shortAddress}</span><a href={site.mapUrl} target="_blank" rel="noreferrer">Open map ↗</a></div>
      </div></section>
    </main>
  );
}
