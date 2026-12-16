import { AppError } from "../utils/AppError.js";

// Role-based access control. Use after `protect`:
//   router.use(protect, authorize("admin"));
export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      throw new AppError("Not logged in", 401);
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError("You do not have permission to do this", 403);
    }
    next();
  };
}
