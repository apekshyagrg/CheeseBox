import { cardClass, cardTitleClass } from "./adminStyles";

export default function AdminCard({ title, children, className = "" }) {
  return (
    <section className={`${cardClass} ${className}`}>
      {title && <h2 className={cardTitleClass}>{title}</h2>}
      {children}
    </section>
  );
}
