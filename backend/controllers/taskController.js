// taskController.js
import Task from "../models/mongodb/Task.js";
import Project from "../models/mongodb/Project.js";
import Notification from "../models/mongodb/Notification.js";
import { validateTask } from "../middleware/validationMiddleware.js";
import { auditLog } from "../middleware/auditMiddleware.js";

export const getTasks = async (req, res) => {
  try {
    const organizationId = req.user.organizationId;
    const { projectId, status, priority, assignedTo, dueDate, page = 1, limit = 20 } = req.query;

    const query = { organizationId, isArchived: false };
    
    if (projectId) query.projectId = projectId;
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query['assignedTo.userId'] = assignedTo;
    if (dueDate) {
      const date = new Date(dueDate);
      query.dueDate = {
        $gte: new Date(date.setHours(0, 0, 0, 0)),
        $lt: new Date(date.setHours(23, 59, 59, 999))
      };
    }

    const tasks = await Task.find(query)
      .populate('projectId', 'name color')
      .sort({ priority: -1, dueDate: 1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Task.countDocuments(query);

    res.json({
      success: true,
      data: {
        tasks,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const createTask = [
  validateTask,
  auditLog('CREATE', 'TASK'),
  async (req, res) => {
    try {
      const {
        title,
        description,
        projectId,
        assignedTo,
        priority = 'medium',
        dueDate,
        estimatedHours,
        tags = []
      } = req.body;

      const organizationId = req.user.organizationId;
      const createdBy = req.user.id;

      // Verify project exists and user has access
      const project = await Project.findOne({
        _id: projectId,
        organizationId,
        isArchived: false
      });

      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found'
        });
      }

      const task = await Task.create({
        title,
        description,
        projectId,
        organizationId,
        assignedTo: assignedTo ? {
          userId: assignedTo,
          assignedAt: new Date(),
          assignedBy: createdBy
        } : undefined,
        createdBy,
        priority,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        estimatedHours,
        tags
      });

      // Create notification for assigned user
      if (assignedTo && assignedTo !== createdBy) {
        await Notification.createNotification({
          userId: assignedTo,
          organizationId,
          type: 'task_assigned',
          title: 'Task Assigned',
          message: `You were assigned to "${title}"`,
          data: { taskId: task._id.toString(), projectId }
        });
      }

      res.status(201).json({
        success: true,
        data: task
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
];

export const updateTask = [
  validateTask,
  auditLog('UPDATE', 'TASK'),
  async (req, res) => {
    try {
      const task = await Task.findById(req.params.id);
      if (!task) return res.status(404).json({ message: "Task not found" });

      if (task.user.toString() !== req.user._id.toString())
        return res.status(401).json({ message: "Not authorized" });

      const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });

      res.status(200).json(updatedTask);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
];

export const deleteTask = [
  auditLog('DELETE', 'TASK'),
  async (req, res) => {
    try {
      const task = await Task.findById(req.params.id);
      if (!task) return res.status(404).json({ message: "Task not found" });

      if (task.user.toString() !== req.user._id.toString())
        return res.status(401).json({ message: "Not authorized" });

      await Task.deleteOne({ _id: req.params.id });

      res.status(200).json({ message: "Task removed" });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
];
