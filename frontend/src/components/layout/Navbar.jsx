import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";
import { homePathFor } from "../../utils/roles";

const links = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Contact", href: "/#contact" },
];

// Links shown once someone is logged in. "My profile" depends on the role.
const memberLinks = (role) => [
  { label: "Booth", to: "/booth" },
  { label: "My profile", to: homePathFor(role) },
  { label: "Community", to: "/community" },
  { label: "Events", to: "/events" },
];

const memberLinkClass = ({ isActive }) =>
  `text-brand-900 underline-offset-4 hover:text-brand-700 ${isActive ? "underline" : ""}`;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    setOpen(false);
    navigate("/");
  }

  return (
    <header className={`sticky top-0 z-20 border-b border-slate-200 backdrop-blur ${user ? "bg-brand-50/90" : "bg-white/90"}`}>
      <Container className="flex h-16 items-center justify-between">
        <Link to="/" aria-label="CheeseBox home">
          <img src="/logo.png" alt="CheeseBox" className="h-10 w-auto" />
        </Link>

        <nav
          className={`hidden items-center md:flex ${user ? "ml-auto mr-8 gap-8 lg:gap-12" : "gap-6"}`}
        >
          {user
            ? memberLinks(user.role).map((link) => (
                <NavLink key={link.label} to={link.to} className={memberLinkClass}>
                  {link.label}
                </NavLink>
              ))
            : links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-slate-600 hover:text-brand-700"
                >
                  {link.label}
                </a>
              ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <Button variant="outline" onClick={handleLogout}>
              Log out
            </Button>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost">
                Log in
              </Button>
              <Button as={Link} to="/register">
                Get started
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="min-h-11 rounded-lg px-4 font-semibold text-slate-700 hover:bg-slate-100 md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {user
              ? memberLinks(user.role).map((link) => (
                  <NavLink
                    key={link.label}
                    to={link.to}
                    onClick={() => setOpen(false)}
                    className={(state) => `rounded-lg px-3 py-3 text-base ${memberLinkClass(state)}`}
                  >
                    {link.label}
                  </NavLink>
                ))
              : links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-3 text-base text-slate-700 hover:bg-slate-100"
                  >
                    {link.label}
                  </a>
                ))}
            <div className="mt-2 flex flex-col gap-2">
              {user ? (
                <Button variant="outline" onClick={handleLogout}>
                  Log out
                </Button>
              ) : (
                <>
                  <Button
                    as={Link}
                    to="/login"
                    variant="outline"
                    onClick={() => setOpen(false)}
                  >
                    Log in
                  </Button>
                  <Button
                    as={Link}
                    to="/register"
                    onClick={() => setOpen(false)}
                  >
                    Get started
                  </Button>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
