// Tests login portals, RBAC and admin CRUD against a running server.
// Needs the admin account from .env (ADMIN_EMAIL / ADMIN_PASSWORD).
import "dotenv/config";

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 8000}`;
const run = Date.now().toString(36);
let passed = 0;
let failed = 0;

async function call(method, path, { body, cookie } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  const setCookie = res.headers.getSetCookie?.()[0];
  return { status: res.status, data, cookie: setCookie?.split(";")[0] };
}

function check(name, ok, extra) {
  if (ok) { passed++; console.log(`  ✓ ${name}`); }
  else { failed++; console.log(`  ✗ ${name}`, extra !== undefined ? JSON.stringify(extra) : ""); }
}

const adminCreds = { identifier: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD };
const normal = {
  username: `viewer_${run}`,
  email: `viewer_${run}@example.com`,
  password: "Passw0rdOK",
  confirm_password: "Passw0rdOK",
};

console.log("Registration cannot create admins");
let r = await call("POST", "/api/auth/register", { body: { ...normal, role: "admin" } });
check("register with role=admin -> 403", r.status === 403, r.data);
r = await call("POST", "/api/auth/register", { body: normal });
check("normal register works, role is 'user'", r.status === 201 && r.data.user?.role === "user", r.data);
const normalId = r.data.user?.user_id;

console.log("\nOne login for everyone (role comes from the database)");
r = await call("POST", "/api/auth/login", { body: adminCreds });
check("admin logs in with the same login -> role admin", r.status === 200 && r.data.user?.role === "admin", r.data);
const adminCookie = r.cookie;
r = await call("POST", "/api/auth/login", { body: { identifier: normal.email, password: "WrongPass1" } });
check("wrong password -> 401", r.status === 401, r.data);
r = await call("POST", "/api/auth/login", { body: { identifier: "nobody@example.com", password: "WrongPass1" } });
check("unknown account -> 401 (same message, no leak)", r.status === 401 && r.data.message === "Invalid email/username or password", r.data);
r = await call("POST", "/api/auth/login", { body: { identifier: "", password: "" } });
check("empty fields -> 400", r.status === 400, r.data);
r = await call("POST", "/api/auth/login", { body: { identifier: normal.email, password: normal.password, role: "admin" } });
check("sending role=admin at login changes nothing (role from DB)", r.status === 200 && r.data.user?.role === "user", r.data);
const userCookie = r.cookie;
r = await call("GET", "/api/auth/me", { cookie: userCookie });
check("/me returns username, email, role, created_at", r.status === 200 && r.data.user?.username === normal.username && r.data.user?.email === normal.email && r.data.user?.role === "user" && !!r.data.user?.created_at && !("password_hash" in r.data.user), r.data);

console.log("\nRBAC on /api/admin");
for (const [name, path] of [["stats", "/api/admin/stats"], ["list", "/api/admin/users"]]) {
  r = await call("GET", path);
  check(`${name} without login -> 401`, r.status === 401, r.data);
  r = await call("GET", path, { cookie: userCookie });
  check(`${name} as normal user -> 403`, r.status === 403, r.data);
}
r = await call("POST", "/api/admin/users", { cookie: userCookie, body: { username: "hacker1", email: "h@e.com", password: "Passw0rdOK", role: "admin" } });
check("normal user cannot create users -> 403", r.status === 403, r.data);
r = await call("PUT", `/api/admin/users/${normalId}`, { cookie: userCookie, body: { role: "admin" } });
check("normal user cannot promote themselves -> 403", r.status === 403, r.data);
r = await call("DELETE", `/api/admin/users/${normalId}`, { cookie: userCookie });
check("normal user cannot delete -> 403", r.status === 403, r.data);

console.log("\nAdmin: stats + read");
r = await call("GET", "/api/admin/stats", { cookie: adminCookie });
check("stats -> 200 with totals", r.status === 200 && r.data.stats.total_users >= 2 && r.data.stats.weekly.length === 8, r.data);
r = await call("GET", `/api/admin/users?search=viewer_${run}`, { cookie: adminCookie });
check("list + search finds the new user", r.status === 200 && r.data.users.length === 1 && r.data.total === 1, r.data);
check("list never returns password hashes", !JSON.stringify(r.data).includes("password"));
r = await call("GET", `/api/admin/users/${normalId}`, { cookie: adminCookie });
check("get one user", r.status === 200 && r.data.user?.email === normal.email, r.data);
r = await call("GET", "/api/admin/users/999999", { cookie: adminCookie });
check("unknown id -> 404", r.status === 404, r.data);
r = await call("GET", "/api/admin/users/abc", { cookie: adminCookie });
check("bad id -> 400", r.status === 400, r.data);

console.log("\nAdmin: create");
const created = { username: `made_${run}`, email: `made_${run}@example.com`, password: "Passw0rdOK", role: "user" };
r = await call("POST", "/api/admin/users", { cookie: adminCookie, body: created });
check("create user -> 201", r.status === 201 && r.data.user?.role === "user", r.data);
const madeId = r.data.user?.user_id;
r = await call("POST", "/api/auth/login", { body: { identifier: created.email, password: created.password } });
check("admin-created user can log in", r.status === 200, r.data);
r = await call("POST", "/api/admin/users", { cookie: adminCookie, body: created });
check("duplicate -> 409", r.status === 409, r.data);
r = await call("POST", "/api/admin/users", { cookie: adminCookie, body: { ...created, username: `bad_${run}`, email: `bad_${run}@e.com`, password: "short" } });
check("weak password -> 400", r.status === 400, r.data);
r = await call("POST", "/api/admin/users", { cookie: adminCookie, body: { ...created, username: `bad_${run}`, email: `bad_${run}@e.com`, role: "root" } });
check("invalid role -> 400", r.status === 400, r.data);

console.log("\nAdmin: update + roles");
r = await call("PUT", `/api/admin/users/${madeId}`, { cookie: adminCookie, body: { username: `renamed_${run}`, email: created.email, password: "" } });
check("update username (blank password keeps old one)", r.status === 200 && r.data.user?.username === `renamed_${run}`, r.data);
r = await call("POST", "/api/auth/login", { body: { identifier: created.email, password: created.password } });
check("old password still works after blank-password update", r.status === 200, r.data);
r = await call("PUT", `/api/admin/users/${madeId}`, { cookie: adminCookie, body: { password: "NewPassw0rd" } });
check("update password -> 200", r.status === 200, r.data);
r = await call("POST", "/api/auth/login", { body: { identifier: created.email, password: "NewPassw0rd" } });
check("new password works", r.status === 200, r.data);
r = await call("PUT", `/api/admin/users/${madeId}`, { cookie: adminCookie, body: { email: normal.email } });
check("email already used -> 409", r.status === 409, r.data);
r = await call("PATCH", `/api/admin/users/${madeId}/role`, { cookie: adminCookie, body: { role: "admin" } });
check("promote to admin", r.status === 200 && r.data.user?.role === "admin", r.data);
r = await call("PATCH", `/api/admin/users/${madeId}/role`, { cookie: adminCookie, body: { role: "wizard" } });
check("invalid role on PATCH -> 400", r.status === 400, r.data);
r = await call("PATCH", `/api/admin/users/${madeId}/role`, { cookie: adminCookie, body: { role: "user" } });
check("demote back to user", r.status === 200 && r.data.user?.role === "user", r.data);

console.log("\nAdmin: block");
r = await call("PUT", `/api/admin/users/${normalId}`, { cookie: adminCookie, body: { status: "blocked" } });
check("block user", r.status === 200 && r.data.user?.status === "blocked", r.data);
r = await call("GET", "/api/auth/me", { cookie: userCookie });
check("blocked user's old cookie stops working (403)", r.status === 403, r.data);
r = await call("POST", "/api/auth/login", { body: { identifier: normal.email, password: normal.password } });
check("blocked user cannot log in (403)", r.status === 403, r.data);
r = await call("PUT", `/api/admin/users/${normalId}`, { cookie: adminCookie, body: { status: "active" } });
check("unblock user", r.status === 200 && r.data.user?.status === "active", r.data);

console.log("\nAdmin: safety rules");
r = await call("GET", "/api/auth/me", { cookie: adminCookie });
const adminId = r.data.user?.user_id;
r = await call("DELETE", `/api/admin/users/${adminId}`, { cookie: adminCookie });
check("admin cannot delete self -> 400", r.status === 400, r.data);
r = await call("PATCH", `/api/admin/users/${adminId}/role`, { cookie: adminCookie, body: { role: "user" } });
check("admin cannot demote self -> 400", r.status === 400, r.data);
r = await call("PUT", `/api/admin/users/${adminId}`, { cookie: adminCookie, body: { status: "blocked" } });
check("admin cannot block self -> 400", r.status === 400, r.data);

console.log("\nAdmin: delete");
for (const id of [madeId, normalId]) {
  r = await call("DELETE", `/api/admin/users/${id}`, { cookie: adminCookie });
  check(`delete user ${id} -> 200`, r.status === 200, r.data);
  r = await call("GET", `/api/admin/users/${id}`, { cookie: adminCookie });
  check(`user ${id} is gone -> 404`, r.status === 404, r.data);
}
r = await call("GET", "/api/auth/me", { cookie: userCookie });
check("deleted user's cookie stops working (401)", r.status === 401, r.data);

console.log("\nPrimary admin is protected from other admins");
const second = { username: `second_${run}`, email: `second_${run}@example.com`, password: "Passw0rdOK", role: "admin" };
r = await call("POST", "/api/admin/users", { cookie: adminCookie, body: second });
check("create a second admin", r.status === 201 && r.data.user?.role === "admin", r.data);
const secondId = r.data.user?.user_id;
r = await call("POST", "/api/auth/login", { body: { identifier: second.email, password: second.password } });
const secondCookie = r.cookie;
check("second admin can log in", r.status === 200, r.data);
r = await call("GET", `/api/admin/users/${adminId}`, { cookie: secondCookie });
check("primary admin is flagged is_primary_admin", r.status === 200 && r.data.user?.is_primary_admin === true, r.data);
r = await call("DELETE", `/api/admin/users/${adminId}`, { cookie: secondCookie });
check("other admin cannot delete primary -> 403", r.status === 403, r.data);
r = await call("PATCH", `/api/admin/users/${adminId}/role`, { cookie: secondCookie, body: { role: "user" } });
check("other admin cannot demote primary -> 403", r.status === 403, r.data);
r = await call("PUT", `/api/admin/users/${adminId}`, { cookie: secondCookie, body: { status: "blocked" } });
check("other admin cannot block primary -> 403", r.status === 403, r.data);
r = await call("PUT", `/api/admin/users/${adminId}`, { cookie: secondCookie, body: { password: "Hijack1234" } });
check("other admin cannot reset primary's password -> 403", r.status === 403, r.data);
r = await call("PUT", `/api/admin/users/${adminId}`, { cookie: adminCookie, body: { email: "other@example.com" } });
check("primary cannot change its own email -> 403", r.status === 403, r.data);
r = await call("POST", "/api/auth/login", { body: { ...adminCreds } });
check("primary admin still logs in with original password", r.status === 200, r.data);
r = await call("DELETE", `/api/admin/users/${adminId}`, { cookie: adminCookie });
check("primary still cannot delete itself -> 400", r.status === 400, r.data);
r = await call("DELETE", `/api/admin/users/${secondId}`, { cookie: adminCookie });
check("primary can delete the second admin", r.status === 200, r.data);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
