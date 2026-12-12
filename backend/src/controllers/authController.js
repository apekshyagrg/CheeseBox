import bcrypt from "bcryptjs";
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
  findById,
  touchLastLogin,
} from "../models/userModel.js";

const DUMMY_HASH = bcrypt.hashSync("cheesebox-dummy-password", 10);

export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const username = req.body.username.trim();
  const email = req.body.email.trim().toLowerCase();

  if (await findByEmail(email)) {
    throw new AppError("Email already registered", 409);
  }
  if (await findByUsername(username)) {
    throw new AppError("Username is already taken", 409);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(username, email, passwordHash);
  res.status(201).json({ message: "Registered successfully", user });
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

export async function me(req, res) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("Account no longer exists", 401);
  }
  if (user.status === "blocked") {
    throw new AppError("Your account has been blocked", 403);
  }
  res.json({ user });
}