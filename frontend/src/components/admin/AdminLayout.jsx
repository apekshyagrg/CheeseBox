import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const navLinks = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/users", label: "Users" },
  { to: "/admin/events", label: "Events" },
];

// Header + page frame for the admin area, matching the admin mockup.
export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function onClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-brand-50 text-brand-900">
      <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-brand-900 pb-4">
          <div className="flex items-center gap-4">
            <Link to="/admin" aria-label="CheeseBox admin home">
              <img src="/logo.png" alt="CheeseBox" className="h-10 w-auto" />
            </Link>
            <span className="rounded-md bg-brand-900 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-white">
              ADMIN
            </span>
          </div>

          <div className="flex items-center gap-6">
            <nav className="flex items-center gap-6 text-sm">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `hover:text-brand-700 ${isActive ? "underline underline-offset-4" : ""}`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Account menu"
                aria-expanded={menuOpen}
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-brand-900 bg-butter text-sm font-extrabold"
              >
                {user.username.charAt(0).toUpperCase()}
              </button>
              {menuOpen && (
                <div className="absolute right-0 z-30 mt-2 w-56 rounded-xl border-2 border-brand-900 bg-white p-3 shadow-lg">
                  <p className="truncate text-sm font-bold">{user.username}</p>
                  <p className="truncate text-xs text-slate-600">{user.email}</p>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-3 w-full rounded-lg border-2 border-brand-900 py-2 text-sm font-semibold hover:bg-peach"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
