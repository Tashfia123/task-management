import { Router } from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  getUserProfile,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { auditLog } from "../middleware/auditMiddleware.js";

const router = Router();
router.post("/register", auditLog('REGISTER', 'AUTH'), registerUser);
router.post("/login", auditLog('LOGIN', 'AUTH'), loginUser);
router.get("/logout", auditLog('LOGOUT', 'AUTH'), logoutUser);
router.get("/profile", protect, getUserProfile);

export default router;
