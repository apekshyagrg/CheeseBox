import bcrypt from "bcryptjs";
import { fileUrl } from "../middleware/upload.js";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import {
  createUser,
  findByEmail,
  findByUsername,
  findByIdentifier,
  touchLastLogin,
  updateUserById,
} from "../models/userModel.js";

const DUMMY_HASH = bcrypt.hashSync("cheesebox-dummy-password", 10);

export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    // Trying to send a role (for example "admin") is a permission problem
    const status = error.startsWith("Role cannot") ? 403 : 400;
    throw new AppError(error, status);
  }

  if (!req.file) throw new AppError("Profile picture is required", 400);

  const username = req.body.username.trim();
  const email = req.body.email.trim().toLowerCase();

  if (await findByEmail(email)) {
    throw new AppError("Email already registered", 409);
  }
  if (await findByUsername(username)) {
    throw new AppError("Username is already taken", 409);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  // Role is fixed to "user" here. It is never read from the request.
  const user = await createUser(username, email, passwordHash, "user");
  await updateUserById(user.user_id, { avatar_url: fileUrl(req.file) });
  res.status(201).json({ message: "Account created successfully", user });
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const { identifier, email, username } = req.body;
  const who = (identifier ?? email ?? username).trim();

  const user = await findByIdentifier(who);
  const passwordMatches = await bcrypt.compare(
    req.body.password,
    user ? user.password_hash : DUMMY_HASH,
  );
  if (!user || !passwordMatches) {
    throw new AppError("Invalid email/username or password", 401);
  }
  if (user.status === "blocked") {
    throw new AppError("Your account has been blocked", 403);
  }

  // One login for everyone. The role comes from the database and is sent back
  // so the app can open the right dashboard and menu.
  await touchLastLogin(user.user_id);
  const token = signToken(user.user_id);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.json({
    message: "Logged in successfully",
    user: {
      user_id: user.user_id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
  });
}

export async function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out" });
}

// `protect` already loaded the current user from the database.
export async function me(req, res) {
  res.json({ message: "Account details retrieved", user: req.user });
}
