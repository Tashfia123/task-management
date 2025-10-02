import { Router } from "express";
import {
  getDashboardAnalytics,
  getProjectAnalytics,
  getUserPerformance
} from "../controllers/analyticsController.js";
import { protect } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = Router();

// All routes require authentication
router.use(protect);

// Analytics routes
router.get("/dashboard", getDashboardAnalytics);
router.get("/project/:projectId", getProjectAnalytics);
router.get("/user/:userId", requireRole(['moderator', 'admin']), getUserPerformance);

export default router;
