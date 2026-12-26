import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateUserInput, ROLES, STATUSES } from "../utils/validator.js";
import {
  createUser,
  findById,
  findByEmail,
  findByUsername,
  listUsers,
  updateUserById,
  deleteUserById,
  getUserStats,
} from "../models/userModel.js";

// The first admin (ADMIN_EMAIL in .env) is protected: no other admin can edit,
// demote, block or delete it. It is matched by email.
function isPrimaryAdmin(user) {
  const primary = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(primary) && user.email.toLowerCase() === primary;
}

// Adds is_primary_admin so the frontend can lock the right controls.
function withFlag(user) {
  return user && { ...user, is_primary_admin: isPrimaryAdmin(user) };
}

function assertNotProtected(target, actor) {
  if (isPrimaryAdmin(target) && target.user_id !== actor.user_id) {
    throw new AppError(
      "The primary admin account is protected and can only be managed by itself",
      403,
    );
  }
}

function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid user id", 400);
  }
  return id;
}

async function getExistingUser(raw) {
  const user = await findById(parseId(raw));
  if (!user) {
    throw new AppError("User not found", 404);
  }
  return user;
}

// Email / username must not belong to a different user.
async function assertUnique({ email, username }, ownId = null) {
  if (email) {
    const other = await findByEmail(email);
    if (other && other.user_id !== ownId) {
      throw new AppError("Email already registered", 409);
    }
  }
  if (username) {
    const other = await findByUsername(username);
    if (other && other.user_id !== ownId) {
      throw new AppError("Username is already taken", 409);
    }
  }
}

/* READ */

export async function getStats(req, res) {
  res.json({ message: "Dashboard statistics retrieved", stats: await getUserStats() });
}

export async function getUsers(req, res) {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const role = ROLES.includes(req.query.role) ? req.query.role : undefined;
  const status = STATUSES.includes(req.query.status) ? req.query.status : undefined;

  const { users, total } = await listUsers({ search, role, status, page, limit });
  res.json({
    message: "Users retrieved", users: users.map(withFlag),
    total,
    page,
    limit,
    totalPages: Math.max(Math.ceil(total / limit), 1),
  });
}

export async function getUser(req, res) {
  res.json({ message: "User retrieved", user: withFlag(await getExistingUser(req.params.id)) });
}

/* CREATE */

export async function createUserByAdmin(req, res) {
  const error = validateUserInput(req.body, { isCreate: true });
  if (error) throw new AppError(error, 400);

  const username = req.body.username.trim();
  const email = req.body.email.trim().toLowerCase();
  const role = req.body.role ?? "user";

  await assertUnique({ email, username });

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(username, email, passwordHash, role);
  // Blocked-on-create is allowed too
  const finalUser =
    req.body.status === "blocked"
      ? await updateUserById(user.user_id, { status: "blocked" })
      : user;

  res.status(201).json({ message: "User created", user: withFlag(finalUser) });
}

/* UPDATE */

export async function updateUser(req, res) {
  const target = await getExistingUser(req.params.id);
  assertNotProtected(target, req.user);
  const error = validateUserInput(req.body, { isCreate: false });
  if (error) throw new AppError(error, 400);

  const changes = {};
  if (req.body.username !== undefined) changes.username = req.body.username.trim();
  if (req.body.email !== undefined) changes.email = req.body.email.trim().toLowerCase();
  if (req.body.role !== undefined) changes.role = req.body.role;
  if (req.body.status !== undefined) changes.status = req.body.status;
  if (req.body.password) {
    changes.password_hash = await bcrypt.hash(req.body.password, 10);
  }

  // Admins cannot lock themselves out
  if (target.user_id === req.user.user_id) {
    if (changes.role && changes.role !== "admin") {
      throw new AppError("You cannot remove your own admin role", 400);
    }
    if (changes.status === "blocked") {
      throw new AppError("You cannot block your own account", 400);
    }
  }

  // The primary admin is found by its email, so that email is changed in .env
  if (
    isPrimaryAdmin(target) &&
    changes.email &&
    changes.email !== target.email.toLowerCase()
  ) {
    throw new AppError(
      "The primary admin email is set in .env and cannot be changed here",
      403,
    );
  }

  await assertUnique(changes, target.user_id);
  const user = await updateUserById(target.user_id, changes);
  res.json({ message: "User updated", user: withFlag(user) });
}

export async function updateUserRole(req, res) {
  const target = await getExistingUser(req.params.id);
  assertNotProtected(target, req.user);
  const { role } = req.body ?? {};

  if (!ROLES.includes(role)) {
    throw new AppError("Role must be user or admin", 400);
  }
  if (target.user_id === req.user.user_id && role !== "admin") {
    throw new AppError("You cannot remove your own admin role", 400);
  }

  const user = await updateUserById(target.user_id, { role });
  res.json({ message: `Role changed to ${role}`, user: withFlag(user) });
}

/* DELETE */

export async function deleteUser(req, res) {
  const target = await getExistingUser(req.params.id);
  assertNotProtected(target, req.user);
  if (target.user_id === req.user.user_id) {
    throw new AppError("You cannot delete your own account", 400);
  }
  await deleteUserById(target.user_id);
  res.json({ message: "User deleted" });
}
