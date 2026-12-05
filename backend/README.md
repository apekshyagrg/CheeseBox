# Cheese Box - Backend (login & register)

Node.js + Express 5 + PostgreSQL. Same structure as the class backend
(`server.js` + `src/config, controllers, middleware, models, routes, scripts, utils`).
This folder only has **register / login**. All other features are in `../backend-full`.

## Run it

```bash
npm install
cp .env.example .env     # set DB_PASSWORD and JWT_SECRET
npm run dev              # http://localhost:8000
npm test                 # in a 2nd terminal, with the server running
```

The database (`cheesebox`) and the `users` table are created automatically on first start.

Handy scripts: `npm run users` (print all users), `npm run reset` (drop the users table).

## Endpoints

| Method | URL | Body | What it does |
|---|---|---|---|
| POST | `/api/auth/register` | `username, email, password, confirm_password` | creates the account (201). Does **not** log in |
| POST | `/api/auth/login` | `identifier` (email **or** username), `password` | logs in, sets the `token` cookie |
| POST | `/api/auth/logout` | - | clears the cookie |
| GET | `/api/auth/me` | - | current user (needs login) |

Rules: username 3-30 characters (letters, numbers, `_`, `.`); password 8-72 characters with at
least one letter and one number. Email and username are unique, ignoring upper/lower case.

Errors always look like `{ "message": "..." }` with 400 (bad input), 401 (wrong login / not logged in),
403 (blocked) or 409 (email/username taken).

## Using it from the frontend

The login is an **httpOnly cookie**, so every `fetch` must send `credentials: "include"`:

```js
const API = "http://localhost:8000/api/auth";

// register
await fetch(`${API}/register`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  credentials: "include",
  body: JSON.stringify({ username, email, password, confirm_password }),
});

// login
const res = await fetch(`${API}/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  credentials: "include",
  body: JSON.stringify({ identifier, password }),
});
const data = await res.json();      // { message, user } - or { message } on error

// who am I? (e.g. on page load)
const me = await fetch(`${API}/me`, { credentials: "include" });
```

Open the frontend through a local server (e.g. VS Code "Live Server" on port 5500) and make sure its
address is listed in `CLIENT_ORIGIN` in `.env`. Opening the HTML file directly (`file://`) will not work with cookies.

## Admin accounts

Not part of this folder. To make a user an admin for now: `UPDATE users SET role = 'admin' WHERE username = '...';`
