import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createPostsTable } from "../models/postModel.js";
import { createEventsTable } from "../models/eventModel.js";
import { seedAdmin } from "./seedAdmin.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createPostsTable();
  await createEventsTable();
  await seedAdmin();
}
