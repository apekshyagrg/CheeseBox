import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { AppError } from "../utils/AppError.js";
import { findById } from "../models/userModel.js";

// Checks the login cookie, then loads the user from the database so the role
// and status are always current (a role change or block applies immediately,
// even if the person still holds an old cookie).
export async function protect(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    throw new AppError("Not logged in", 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  const user = await findById(decoded.id);
  if (!user) {
    throw new AppError("Account no longer exists", 401);
  }
  if (user.status === "blocked") {
    throw new AppError("Your account has been blocked", 403);
  }

  req.userId = user.user_id;
  req.user = user;
  next();
}
