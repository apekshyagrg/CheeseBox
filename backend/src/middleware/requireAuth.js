import { AppError } from "../utils/AppError.js";
import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { findById } from "../models/userModel.js";

// Put this before any route that needs a logged-in user. Sets req.user.
export async function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    throw new AppError("Please log in first", 401);
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new AppError("Session expired. Please log in again", 401);
  }

  // Look the user up every time so a blocked/deleted account stops working at once
  const user = await findById(payload.id);
  if (!user) {
    throw new AppError("Account no longer exists", 401);
  }
  if (user.status === "blocked") {
    throw new AppError("Your account has been blocked", 403);
  }
  req.user = user;
  next();
}
