export default function SectionHeading({ eyebrow, title, description, align = "center" }) {
  return (
    <div className={"section-heading section-heading--" + align}>
      {eyebrow && <p className="eyebrow section-heading__eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      {description && <p className="section-heading__description">{description}</p>}
    </div>
  );
}
