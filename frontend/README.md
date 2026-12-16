# CheeseBox Frontend

React + Vite + Tailwind CSS v4 + React Router. Login and register are connected to the backend.

## Run
1. Start the backend first (`npm run dev` in the backend folder, port 8000).
2. In this folder:
   npm install
   npm run dev
3. Open http://localhost:5173

The backend's `CLIENT_ORIGIN` must include `http://localhost:5173`.
To use a different backend address, create a `.env` file with `VITE_API_URL=http://localhost:8000`.

## Folders
- src/api/client.js          all fetch calls (credentials: "include" so the login cookie works)
- src/context/AuthProvider   keeps the logged-in user, login(), logout() (read it with hooks/useAuth)
- src/components/ui          Button, Input, PasswordInput, Card, Alert
- src/components/layout      Navbar, Footer, Layout, Container
- src/components/landing     Hero, Features, HowItWorks
- src/components/auth        AuthCard, ProtectedRoute
- src/pages                  Home, Login, Register, Dashboard, Terms, NotFound
- src/utils/validators.js    same rules as the backend


## Sprint 4 additions

- `/login` is one login page for everyone. After login the role from the database decides where you land:
  admins go to `/admin`, users go to `/dashboard`.
- `/dashboard` (users): username, email, role and account creation date/time, loaded from the database.
- `/admin` (admins): totals, sign-ups per week, role/status breakdown, recent sign-ups.
- `/admin/users` (admins): search, filter, view details, create, edit, delete users and change roles.
- `routes/GuestRoute` (login/register), `routes/ProtectedRoute` (needs login) and `routes/RoleRoute roles={["admin"]}`
  (shows the 403 page to other roles) guard pages on the frontend. The backend checks the
  role again on every admin request, so hiding a page is never the only protection.

New files: `src/components/admin/*`, `src/pages/AdminDashboard.jsx`, `src/pages/AdminUsers.jsx`,
`src/routes/*`, `src/hooks/useAuth.js`, `src/hooks/useDebounce.js`, `src/context/AuthProvider.jsx`,
`src/pages/Forbidden.jsx`, `src/components/ui/Select.jsx`, `src/utils/roles.js`, `src/utils/format.js`.

Run the backend first (see the backend README), then `npm install && npm run dev`.
Backend CORS must allow the URL you open (default `http://localhost:5173`).
