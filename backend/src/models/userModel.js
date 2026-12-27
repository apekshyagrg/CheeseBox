import pool from "../config/db.js";

export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      user_id       SERIAL PRIMARY KEY,
      username      VARCHAR(30)  NOT NULL,
      email         VARCHAR(255) NOT NULL,
      password_hash TEXT         NOT NULL,
      role          VARCHAR(10)  NOT NULL DEFAULT 'user'
                    CHECK (role IN ('user', 'admin')),
      status        VARCHAR(10)  NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active', 'blocked')),
      created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
      last_login_at TIMESTAMPTZ
    )
  `);

  // Databases created by the earlier sprint used TIMESTAMP (no time zone).
  // Upgrade them in place so dates show correctly in every browser.
  await pool.query(`
    DO $$
    BEGIN
      IF (SELECT data_type FROM information_schema.columns
          WHERE table_name = 'users' AND column_name = 'created_at')
         = 'timestamp without time zone' THEN
        ALTER TABLE users ALTER COLUMN created_at TYPE TIMESTAMPTZ;
        ALTER TABLE users ALTER COLUMN last_login_at TYPE TIMESTAMPTZ;
      END IF;
    END $$;
  `);

  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT");

  await pool.query(
    "CREATE UNIQUE INDEX IF NOT EXISTS users_username_lower_idx ON users (LOWER(username))",
  );
  await pool.query(
    "CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx ON users (LOWER(email))",
  );
}

// Never includes password_hash.
const PUBLIC_COLUMNS =
  "user_id, username, email, role, status, created_at, last_login_at, avatar_url";

export async function findByEmail(email) {
  const result = await pool.query(
    "SELECT * FROM users WHERE LOWER(email) = LOWER($1)",
    [email],
  );
  return result.rows[0];
}

export async function findByUsername(username) {
  const result = await pool.query(
    "SELECT * FROM users WHERE LOWER(username) = LOWER($1)",
    [username],
  );
  return result.rows[0];
}

export async function findByIdentifier(identifier) {
  const result = await pool.query(
    `SELECT * FROM users
     WHERE LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($1)
     LIMIT 1`,
    [identifier],
  );
  return result.rows[0];
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE user_id = $1`,
    [id],
  );
  return result.rows[0];
}

// Public sign-up always creates a normal user. Only admins (or the seed
// script) can pass another role.
export async function createUser(username, email, passwordHash, role = "user") {
  const result = await pool.query(
    `INSERT INTO users (username, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING ${PUBLIC_COLUMNS}`,
    [username, email, passwordHash, role],
  );
  return result.rows[0];
}

export async function touchLastLogin(id) {
  await pool.query("UPDATE users SET last_login_at = NOW() WHERE user_id = $1", [id]);
}

/* ---------- Admin: CRUD + stats ---------- */

export async function listUsers({ search, role, status, page = 1, limit = 10 }) {
  const where = [];
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    where.push(`(username ILIKE $${params.length} OR email ILIKE $${params.length})`);
  }
  if (role) {
    params.push(role);
    where.push(`role = $${params.length}`);
  }
  if (status) {
    params.push(status);
    where.push(`status = $${params.length}`);
  }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const count = await pool.query(`SELECT COUNT(*)::int AS total FROM users ${clause}`, params);

  const rows = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users ${clause}
     ORDER BY user_id
     LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, (page - 1) * limit],
  );

  return { users: rows.rows, total: count.rows[0].total };
}

const UPDATABLE = ["username", "email", "role", "status", "password_hash", "avatar_url"];

// `fields` only contains the columns that should change.
export async function updateUserById(id, fields) {
  const keys = Object.keys(fields).filter((k) => UPDATABLE.includes(k));
  if (keys.length === 0) return findById(id);

  const sets = keys.map((key, i) => `${key} = $${i + 1}`);
  const values = keys.map((key) => fields[key]);
  const result = await pool.query(
    `UPDATE users SET ${sets.join(", ")}
     WHERE user_id = $${keys.length + 1}
     RETURNING ${PUBLIC_COLUMNS}`,
    [...values, id],
  );
  return result.rows[0];
}

export async function deleteUserById(id) {
  const result = await pool.query(
    "DELETE FROM users WHERE user_id = $1 RETURNING user_id",
    [id],
  );
  return result.rowCount > 0;
}

export async function getUserStats() {
  const totals = await pool.query(`
    SELECT
      COUNT(*)::int                                              AS total_users,
      COUNT(*) FILTER (WHERE role = 'admin')::int                AS admins,
      COUNT(*) FILTER (WHERE role = 'user')::int                 AS regular_users,
      COUNT(*) FILTER (WHERE status = 'blocked')::int            AS blocked,
      COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int  AS new_this_week,
      COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days')::int AS new_this_month,
      COUNT(*) FILTER (WHERE created_at >= date_trunc('day', NOW()))::int   AS new_today
    FROM users
  `);

  // Sign-ups for each of the last 8 weeks (weeks with no sign-ups count as 0)
  const weekly = await pool.query(`
    SELECT to_char(w.week_start, 'YYYY-MM-DD') AS week_start,
           COUNT(u.user_id)::int AS count
    FROM generate_series(
           date_trunc('week', NOW()) - INTERVAL '7 weeks',
           date_trunc('week', NOW()),
           INTERVAL '1 week'
         ) AS w(week_start)
    LEFT JOIN users u
      ON u.created_at >= w.week_start
     AND u.created_at <  w.week_start + INTERVAL '1 week'
    GROUP BY w.week_start
    ORDER BY w.week_start
  `);

  const recent = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY created_at DESC, user_id DESC LIMIT 5`,
  );

  return { ...totals.rows[0], weekly: weekly.rows, recent: recent.rows };
}
