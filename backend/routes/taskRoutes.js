import { Router } from "express";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../controllers/taskController.js";
import { protect } from "../middleware/authMiddleware.js";
import { auditLog } from "../middleware/auditMiddleware.js";

const router = Router();
router.route("/").get(protect, auditLog('READ', 'TASK'), getTasks).post(protect, createTask);
router.route("/:id").put(protect, updateTask).delete(protect, deleteTask);

export default router;
