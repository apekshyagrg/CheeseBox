import pool from "../config/db.js";

export async function createPostsTable() {
  await pool.query(`CREATE TABLE IF NOT EXISTS posts (
    post_id    SERIAL PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    caption    VARCHAR(200) NOT NULL DEFAULT '',
    image_url  TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
}

const SELECT = `SELECT p.*, u.username, u.avatar_url
  FROM posts p JOIN users u USING (user_id)`;

export const listPosts = async () =>
  (await pool.query(`${SELECT} ORDER BY p.created_at DESC LIMIT 50`)).rows;
export const findPost = async (id) =>
  (await pool.query(`${SELECT} WHERE p.post_id = $1`, [id])).rows[0];
export const insertPost = async (userId, caption, imageUrl) =>
  (await pool.query(
    "INSERT INTO posts (user_id, caption, image_url) VALUES ($1, $2, $3) RETURNING *",
    [userId, caption, imageUrl],
  )).rows[0];
export const updateCaption = async (id, caption) =>
  (await pool.query("UPDATE posts SET caption = $1 WHERE post_id = $2 RETURNING *", [caption, id])).rows[0];
export const removePost = (id) => pool.query("DELETE FROM posts WHERE post_id = $1", [id]);
