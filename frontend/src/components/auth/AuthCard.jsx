import { Link } from "react-router-dom";

export default function AuthCard({
  title,
  subtitle,
  tagline,
  children,
  footer,
}) {
  return (
    <div className="grid min-h-screen md:grid-cols-[1.05fr_1fr]">
      <aside className="hidden md:sticky md:top-0 md:h-screen flex-col items-center justify-between overflow-hidden bg-linear-to-b from-[#f7dbe6] via-[#eeb2cb] to-[#e396ba] px-6 py-6 md:flex">
        {/* Logo: bigger, in the top-left corner */}
        <Link to="/" className="absolute left-6 top-4 z-10">
          <img src="/logo.png" alt="CheeseBox" className="h-36 w-auto" />
        </Link>

        {/* Booth: 15% bigger, growing upward so it stays clear of the tagline */}
        <img
          src="/booth.png"
          alt="A photobooth printing a strip of four photos"
          className="my-2 min-h-0 w-full max-w-2xl flex-1 origin-bottom scale-115 object-contain"
          style={{
            maskImage:
              "linear-gradient(to right, transparent, black 22%, black 78%, transparent), linear-gradient(to bottom, transparent, black 14%, black 86%, transparent)",
            maskComposite: "intersect",
            WebkitMaskImage:
              "linear-gradient(to right, transparent, black 22%, black 78%, transparent), linear-gradient(to bottom, transparent, black 14%, black 86%, transparent)",
            WebkitMaskComposite: "source-in",
          }}
        />

        <div className="relative z-10 text-center">
          <p className="text-2xl font-extrabold text-brand-900">{tagline}</p>
          <p className="mt-2 text-xs text-brand-900/70">
            Photo strips &nbsp;·&nbsp; Private events &nbsp;·&nbsp; Community
          </p>
        </div>
      </aside>

      <main className="flex items-center justify-center bg-brand-50 px-6 py-10 sm:px-10">
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-8 block md:hidden">
            <img src="/logo.png" alt="CheeseBox" className="h-12 w-auto" />
          </Link>
          <h1 className="text-3xl font-extrabold text-brand-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
          <div className="mt-6">{children}</div>
          {footer && (
            <p className="mt-6 text-center text-sm text-slate-600">{footer}</p>
          )}
        </div>
      </main>
    </div>
  );
}