import pool from "../config/db.js";

export async function createEventsTable() {
  await pool.query(`CREATE TABLE IF NOT EXISTS events (
    event_id   SERIAL PRIMARY KEY,
    title      VARCHAR(100) NOT NULL,
    event_date DATE NOT NULL,
    image_url  TEXT
  )`);
}

const COLUMNS = "event_id, title, to_char(event_date, 'YYYY-MM-DD') AS event_date, image_url";
export const listEvents = async () =>
  (await pool.query(`SELECT ${COLUMNS} FROM events ORDER BY events.event_date`)).rows;
export const findEvent = async (id) =>
  (await pool.query(`SELECT ${COLUMNS} FROM events WHERE event_id = $1`, [id])).rows[0];
export const insertEvent = async (title, date, image) =>
  (await pool.query(`INSERT INTO events (title, event_date, image_url) VALUES ($1,$2,$3) RETURNING ${COLUMNS}`, [title, date, image])).rows[0];
export const updateEventById = async (id, title, date, image) =>
  (await pool.query(`UPDATE events SET title=$1, event_date=$2, image_url=$3 WHERE event_id=$4 RETURNING ${COLUMNS}`, [title, date, image, id])).rows[0];
export const removeEvent = (id) => pool.query("DELETE FROM events WHERE event_id = $1", [id]);
