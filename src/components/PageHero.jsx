import { Link } from "react-router-dom";

export default function PageHero({ eyebrow, title, description, image = "/slideimages/assembly.png" }) {
  return (
    <section className="page-hero" style={{ "--page-hero-image": 'url("' + image + '")' }}>
      <div className="container page-hero__content">
        <div className="breadcrumbs"><Link to="/">Home</Link><span aria-hidden="true">/</span><span>{title}</span></div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="page-hero__description">{description}</p>}
      </div>
    </section>
  );
}
