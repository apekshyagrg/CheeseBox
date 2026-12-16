export default function Select({ label, id, error, className = "", children, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-[11px] font-bold uppercase tracking-wider text-slate-900"
        >
          {label}
        </label>
      )}
      <select
        id={id}
        aria-invalid={error ? "true" : "false"}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 text-base text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 ${
          error ? "border-red-500" : "border-slate-300"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
