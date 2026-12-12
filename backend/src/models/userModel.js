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
      created_at    TIMESTAMP    NOT NULL DEFAULT NOW(),
      last_login_at TIMESTAMP
    )
  `);
  // Usernames and emails are unique regardless of upper/lower case
  await pool.query(
    "CREATE UNIQUE INDEX IF NOT EXISTS users_username_lower_idx ON users (LOWER(username))",
  );
  await pool.query(
    "CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx ON users (LOWER(email))",
  );
}

const PUBLIC_COLUMNS = "user_id, username, email, role, status, created_at";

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

// Login accepts either the email or the username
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

export async function createUser(username, email, passwordHash) {
  const result = await pool.query(
    `INSERT INTO users (username, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING ${PUBLIC_COLUMNS}`,
    [username, email, passwordHash],
  );
  return result.rows[0];
}

export async function touchLastLogin(id) {
  await pool.query("UPDATE users SET last_login_at = NOW() WHERE user_id = $1", [id]);
}
