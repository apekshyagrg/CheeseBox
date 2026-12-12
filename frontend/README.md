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
- src/context/AuthContext    keeps the logged-in user, login(), logout()
- src/components/ui          Button, Input, PasswordInput, Card, Alert
- src/components/layout      Navbar, Footer, Layout, Container
- src/components/landing     Hero, Features, HowItWorks
- src/components/auth        AuthCard, ProtectedRoute
- src/pages                  Home, Login, Register, Dashboard, Terms, NotFound
- src/utils/validators.js    same rules as the backend
