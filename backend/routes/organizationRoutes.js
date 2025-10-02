import { Router } from "express";
import {
  createOrganization,
  getOrganization,
  updateOrganization,
  getOrganizationStats
} from "../controllers/organizationController.js";
import { protect } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";

const router = Router();

// Public routes
router.post("/", createOrganization);

// Protected routes
router.get("/", protect, getOrganization);
router.put("/", protect, requireAdmin, updateOrganization);
router.get("/stats", protect, getOrganizationStats);

export default router;
