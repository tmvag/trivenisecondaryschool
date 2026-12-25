import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { notices as defaultNotices } from "../data.js";
import useCmsCollection from "../hooks/useCmsCollection.js";
import { firebaseReady } from "../firebase.js";
import "./Notices.css";

function attachmentUrl(notice) {
  const item = notice.fileUrl || notice.pdf || notice.file || notice.attachment || notice.document;
  return typeof item === "string" ? item : item?.url || item?.src || item?.downloadUrl || "";
}
function articleParagraphs(notice) {
  const value = notice.article || notice.content || notice.body || notice.fullDescription || "";
  const paragraphs = Array.isArray(value) ? value : String(value).split(/\n\s*\n/).filter(Boolean);
  return paragraphs.map((part, index) => <p key={index}>{typeof part === "string" ? part : part.text}</p>);
}
export default function NoticeDetail() {
  const notices = useCmsCollection("notices", defaultNotices);
  const { noticeId } = useParams();
  const [shareMessage, setShareMessage] = useState("");
  const [cmsWaiting, setCmsWaiting] = useState(firebaseReady);
  useEffect(() => { if(!firebaseReady)return undefined; const timer=window.setTimeout(()=>setCmsWaiting(false),1800); return ()=>window.clearTimeout(timer); }, []);
  const notice = notices.find(item => String(item.id || item.slug || item.title) === decodeURIComponent(noticeId || ""));
  if (!notice && cmsWaiting) return <main id="main-content" className="section container">Loading notice…</main>;
  if (!notice) return <Navigate to="/notices" replace />;
  const fileUrl = attachmentUrl(notice);
  const isPdf = Boolean(fileUrl && (/\.pdf(?:$|[?#])/i.test(fileUrl) || notice.pdf || notice.fileType === "application/pdf" || notice.mimeType === "application/pdf"));
  const pageUrl = window.location.href;
  const fileName = notice.fileName || notice.pdfName || ((notice.title || "school-notice").replace(/[^a-z0-9]+/gi,"-").toLowerCase() + (isPdf?".pdf":""));
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({title:notice.title,text:notice.description||"Notice from Triveni Secondary School",url:pageUrl});
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(pageUrl); setShareMessage("Notice link copied. You can now share it."); }
      else setShareMessage("Copy this page address from your browser to share the notice.");
    } catch(error) { if(error?.name!=="AbortError") setShareMessage("Sharing was unavailable. Copy this page address to share this notice."); }
  };
  const article=articleParagraphs(notice);
  return <main id="main-content">
    <PageHero eyebrow={notice.category||"OFFICIAL NOTICE"} title={notice.title} description={notice.description||"Official announcement from Triveni Secondary School."} />
    <section className="section"><div className="container notice-detail-wrap">
      <Link className="notice-back-link" to="/notices">← Back to all notices</Link>
      <article className="notice-detail">
        <div className="notice-detail__meta"><span className="notice-row__category">{notice.category||"Notice"}</span><time dateTime={notice.isoDate||undefined}>Published: {notice.date||notice.isoDate||"Date not provided"}</time></div>
        <h2>{notice.title}</h2>
        {notice.description&&<p className="notice-detail__summary">{notice.description}</p>}
        <div className="notice-detail__article">{article.length?article:<p className="notice-no-article">The complete notice is available in the attached document below, if provided.</p>}</div>
        {fileUrl&&<section className="notice-document"><div className="notice-document__heading"><div><span className="eyebrow eyebrow--green">OFFICIAL ATTACHMENT</span><h3>{notice.fileName||notice.pdfName||"Notice document"}</h3></div><a className="button button--primary" href={fileUrl} download={fileName}>↓ Download {isPdf?"PDF":"file"}</a></div>
          {isPdf?<div className="notice-pdf-frame"><iframe title={"PDF document: "+notice.title} src={fileUrl+"#toolbar=1&navpanes=0&view=FitH"} /></div>:<p className="notice-document__open">Attached file: <a href={fileUrl} target="_blank" rel="noreferrer">Open attachment in a new tab ↗</a></p>}
        </section>}
        <div className="notice-detail__actions"><button className="button button--primary" type="button" onClick={share}>↗ Share this notice</button>{fileUrl&&<a className="button button--secondary" href={fileUrl} download={fileName}>↓ Download attachment</a>}</div>
        {shareMessage&&<p className="notice-share-message" role="status">{shareMessage}</p>}
      </article>
    </div></section>
  </main>;
}
