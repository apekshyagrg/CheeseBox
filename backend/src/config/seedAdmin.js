import bcrypt from "bcryptjs";
import { createUser, findByEmail, findByUsername } from "../models/userModel.js";

// Public sign-up can never create an admin, so the first admin comes from
// ADMIN_USERNAME / ADMIN_EMAIL / ADMIN_PASSWORD in .env. Safe to run on every
// start: it does nothing if that account already exists.
export async function seedAdmin() {
  const { ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.log("No ADMIN_* values in .env, skipping admin seed");
    return;
  }

  const email = ADMIN_EMAIL.trim().toLowerCase();
  if ((await findByEmail(email)) || (await findByUsername(ADMIN_USERNAME.trim()))) {
    return;
  }

  const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await createUser(ADMIN_USERNAME.trim(), email, hash, "admin");
  console.log(`Admin account created (${email})`);
}
