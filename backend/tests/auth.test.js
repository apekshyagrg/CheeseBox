
import "dotenv/config";

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 8000}`;
const run = Date.now().toString(36);
let passed = 0;
let failed = 0;

async function call(method, path, { body, cookie } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${BASE}/api/auth${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  // "token=abc; Path=/; HttpOnly" -> "token=abc"
  const setCookie = res.headers.getSetCookie?.()[0];
  return { status: res.status, data, setCookie, cookie: setCookie?.split(";")[0] };
}

function check(name, ok, extra) {
  if (ok) { passed++; console.log(`  ✓ ${name}`); }
  else { failed++; console.log(`  ✗ ${name}`, extra !== undefined ? JSON.stringify(extra) : ""); }
}

const user = {
  username: `cheese_${run}`,
  email: `cheese_${run}@example.com`,
  password: "Passw0rdOK",
  confirm_password: "Passw0rdOK",
};

console.log("Register");
let r = await call("POST", "/register", { body: user });
check("register works (201)", r.status === 201 && r.data.user?.username === user.username, r.data);
check("password is never returned", !JSON.stringify(r.data).includes("assw"), r.data);
check("new users get role 'user'", r.data.user?.role === "user");
r = await call("POST", "/register", { body: user });
check("same email again -> 409", r.status === 409, r.data);
r = await call("POST", "/register", { body: { ...user, email: `other_${run}@example.com`, username: user.username.toUpperCase() } });
check("same username (different case) -> 409", r.status === 409, r.data);
r = await call("POST", "/register", { body: { ...user, username: "ab" } });
check("short username -> 400", r.status === 400, r.data);
r = await call("POST", "/register", { body: { ...user, username: `x_${run}`, email: "not-an-email" } });
check("bad email -> 400", r.status === 400, r.data);
r = await call("POST", "/register", { body: { ...user, username: `x_${run}`, email: `x_${run}@e.com`, password: "short", confirm_password: "short" } });
check("short password -> 400", r.status === 400, r.data);
r = await call("POST", "/register", { body: { ...user, username: `x_${run}`, email: `x_${run}@e.com`, password: "onlyletters", confirm_password: "onlyletters" } });
check("password without a number -> 400", r.status === 400, r.data);
r = await call("POST", "/register", { body: { ...user, username: `x_${run}`, email: `x_${run}@e.com`, confirm_password: "different1" } });
check("passwords do not match -> 400", r.status === 400, r.data);
r = await call("POST", "/register", {});
check("empty body -> 400", r.status === 400, r.data);

console.log("\nLogin");
r = await call("POST", "/login", { body: { identifier: user.email, password: user.password } });
check("login with email", r.status === 200 && r.data.user?.email === user.email, r.data);
check("login sets an httpOnly cookie", /^token=/.test(r.setCookie ?? "") && /HttpOnly/i.test(r.setCookie), r.setCookie);
check("token is not in the JSON body", !JSON.stringify(r.data).includes("eyJ"));
const cookie = r.cookie;
r = await call("POST", "/login", { body: { identifier: user.username.toUpperCase(), password: user.password } });
check("login with username (any case)", r.status === 200, r.data);
r = await call("POST", "/login", { body: { email: user.email, password: user.password } });
check("old-style { email, password } body also works", r.status === 200, r.data);
r = await call("POST", "/login", { body: { identifier: user.email, password: "WrongPass1" } });
check("wrong password -> 401", r.status === 401, r.data);
r = await call("POST", "/login", { body: { identifier: "nobody@example.com", password: "Passw0rdOK" } });
check("unknown user -> 401 (same message)", r.status === 401 && r.data.message === "Invalid email/username or password", r.data);
r = await call("POST", "/login", { body: { identifier: user.email } });
check("missing password -> 400", r.status === 400, r.data);

console.log("\nSession");
r = await call("GET", "/me");
check("/me without cookie -> 401", r.status === 401, r.data);
r = await call("GET", "/me", { cookie: "token=garbage" });
check("/me with bad cookie -> 401", r.status === 401, r.data);
r = await call("GET", "/me", { cookie });
check("/me with cookie returns the user", r.status === 200 && r.data.user?.username === user.username, r.data);
r = await call("POST", "/logout", { cookie });
check("logout clears the cookie", r.status === 200 && /token=;/.test(r.setCookie ?? ""), r.setCookie);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
