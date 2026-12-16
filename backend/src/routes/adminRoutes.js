import { Router } from "express";
import {
  getStats,
  getUsers,
  getUser,
  createUserByAdmin,
  updateUser,
  updateUserRole,
  deleteUser,
} from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = Router();

// Every route below needs a valid login AND the admin role (RBAC).
router.use(protect, authorize("admin"));

router.get("/stats", getStats);

router.get("/users", getUsers);            // Read (list)
router.get("/users/:id", getUser);         // Read (one)
router.post("/users", createUserByAdmin);  // Create
router.put("/users/:id", updateUser);      // Update
router.patch("/users/:id/role", updateUserRole); // Assign role
router.delete("/users/:id", deleteUser);   // Delete

export default router;
