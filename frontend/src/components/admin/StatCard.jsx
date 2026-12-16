import { cardClass, cardTitleClass } from "./adminStyles";

export default function StatCard({ label, value, note }) {
  return (
    <div className={cardClass}>
      <p className={cardTitleClass}>{label}</p>
      <p className="mt-2 text-3xl font-extrabold">{value}</p>
      {note && <p className="mt-1 text-xs text-brand-900/80">{note}</p>}
    </div>
  );
}
