# CheeseBox Backend (Sprint 4)

Express + PostgreSQL API with JWT cookie login, role-based access control (RBAC)
and an admin user-management CRUD.

## Setup

```bash
npm install
cp .env.example .env     # then edit DB_PASSWORD and JWT_SECRET
npm run dev              # http://localhost:8000
```

The database (`DB_NAME`) and the `users` table are created automatically on start.
Older databases are upgraded in place (timestamps become `TIMESTAMPTZ`).

### First admin account
Public registration can never create an admin. The first admin is created on
server start from `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` in `.env`
(default: `admin@cheesebox.com` / `Admin@12345`, **change it**).
Run `npm run seed:admin` to create it without starting the server.

## Folder structure

```
server.js
src/
  config/        db.js, initDb.js, seedAdmin.js
  models/        userModel.js          (all SQL for the users table)
  controllers/   authController.js     (register, login, logout, me)
                 adminController.js    (admin user CRUD, roles, stats)
  routes/        authRoutes.js, adminRoutes.js
  middleware/    authMiddleware.js     (protect: checks login, loads role from DB)
                 roleMiddleware.js     (authorize: RBAC)
                 logger / notFound / errorHandler
  utils/         validator.js, token.js, AppError.js
  scripts/       showUsers.js, resetUsers.js, seedAdmin.js
tests/           auth.test.js, admin.test.js
```

## Database: `users`

| column | notes |
| --- | --- |
| user_id | serial primary key |
| username | unique (case-insensitive) |
| email | unique (case-insensitive) |
| password_hash | bcrypt hash, never returned by the API |
| role | `user` or `admin` (default `user`) |
| status | `active` or `blocked` |
| created_at | `TIMESTAMPTZ`, set by the database |
| last_login_at | `TIMESTAMPTZ` |

## API

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | public (always creates role `user`; sending a role is rejected with 403) |
| POST | `/api/auth/login` | public. One login for everyone. Body: `identifier` (email or username), `password`. Returns the role from the database |
| POST | `/api/auth/logout` | public |
| GET | `/api/auth/me` | logged in. Returns username, email, role, created_at |
| GET | `/api/admin/stats` | admin |
| GET | `/api/admin/users?search=&role=&status=&page=&limit=` | admin |
| GET | `/api/admin/users/:id` | admin |
| POST | `/api/admin/users` | admin (create) |
| PUT | `/api/admin/users/:id` | admin (update; blank password keeps the old one) |
| PATCH | `/api/admin/users/:id/role` | admin (assign role) |
| DELETE | `/api/admin/users/:id` | admin (delete) |

Login rules: there is one login for users and admins. A wrong password or unknown
account is always `401` with the same message. The role is read from the database
and returned, so the app opens the right dashboard. A role sent in the request is
ignored. Blocked accounts get `403`.

RBAC rules: `protect` reloads the user from the database on every request, so a
role change, block or delete applies immediately. Admins cannot delete, block or
demote themselves.

Primary admin: the account whose email is `ADMIN_EMAIL` in `.env` is protected.
No other admin can edit, demote, block, reset the password of or delete it (403),
and its email can only be changed in `.env`. Admin responses include
`is_primary_admin` so the UI can lock those controls.

## Tests

Start the server, then in another terminal:

```bash
npm test      # auth.test.js (23 checks) + admin.test.js (57 checks)
```
