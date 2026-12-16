import pool from "../config/db.js";
import { createUsersTable } from "../models/userModel.js";
import { seedAdmin } from "../config/seedAdmin.js";

try {
  await createUsersTable();
  await seedAdmin();
} finally {
  await pool.end();
}
