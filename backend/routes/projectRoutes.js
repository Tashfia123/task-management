import { Router } from "express";
import {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  addTeamMember,
  removeTeamMember
} from "../controllers/projectController.js";
import { protect } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = Router();

// All routes require authentication
router.use(protect);

// Project CRUD operations
router.post("/", requireRole(['user', 'moderator', 'admin']), createProject);
router.get("/", getProjects);
router.get("/:id", getProject);
router.put("/:id", requireRole(['user', 'moderator', 'admin']), updateProject);
router.delete("/:id", requireRole(['admin']), deleteProject);

// Team management
router.post("/:id/team", requireRole(['user', 'moderator', 'admin']), addTeamMember);
router.delete("/:id/team", requireRole(['user', 'moderator', 'admin']), removeTeamMember);

export default router;
