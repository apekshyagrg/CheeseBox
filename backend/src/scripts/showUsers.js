import pool from "../config/db.js";

try {
  const result = await pool.query(
    "SELECT user_id, username, email, password_hash, role, status, created_at FROM users ORDER BY user_id",
  );
  console.table(result.rows);
} finally {
  await pool.end();
}
