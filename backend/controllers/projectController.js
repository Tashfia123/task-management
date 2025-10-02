import Project from '../models/mongodb/Project.js';
import Task from '../models/mongodb/Task.js';
import Notification from '../models/mongodb/Notification.js';
import { auditLog } from '../middleware/auditMiddleware.js';

// Create project
export const createProject = [
  auditLog('CREATE', 'PROJECT'),
  async (req, res) => {
    try {
      const { name, description, startDate, endDate, priority, color, settings } = req.body;
      const userId = req.user.id;
      const organizationId = req.user.organizationId;

      const project = await Project.create({
        name,
        description,
        organizationId,
        ownerId: userId,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        priority,
        color,
        settings: settings || {},
        teamMembers: [{
          userId,
          role: 'owner',
          joinedAt: new Date()
        }]
      });

      // Create notification for project creation
      await Notification.createNotification({
        userId,
        organizationId,
        type: 'project_created',
        title: 'Project Created',
        message: `You created the project "${name}"`,
        data: { projectId: project._id.toString() }
      });

      res.status(201).json({
        success: true,
        data: project
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
];

// Get all projects for organization
export const getProjects = async (req, res) => {
  try {
    const organizationId = req.user.organizationId;
    const { status, priority, page = 1, limit = 10, search } = req.query;

    const query = { organizationId, isArchived: false };
    
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const projects = await Project.find(query)
      .populate('taskCount')
      .populate('completedTaskCount')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Project.countDocuments(query);

    res.json({
      success: true,
      data: {
        projects,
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

// Get single project
export const getProject = async (req, res) => {
  try {
    const { id } = req.params;
    const organizationId = req.user.organizationId;

    const project = await Project.findOne({
      _id: id,
      organizationId,
      isArchived: false
    }).populate('taskCount').populate('completedTaskCount');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Get recent tasks for the project
    const recentTasks = await Task.find({
      projectId: id,
      organizationId
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title status priority dueDate assignedTo');

    res.json({
      success: true,
      data: {
        project,
        recentTasks
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update project
export const updateProject = [
  auditLog('UPDATE', 'PROJECT'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const organizationId = req.user.organizationId;
      const updateData = req.body;

      const project = await Project.findOne({
        _id: id,
        organizationId,
        isArchived: false
      });

      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found'
        });
      }

      // Check permissions
      const userRole = project.teamMembers.find(
        member => member.userId === req.user.id
      )?.role;

      if (!userRole || !['owner', 'admin'].includes(userRole)) {
        return res.status(403).json({
          success: false,
          message: 'Insufficient permissions'
        });
      }

      // Handle date fields
      if (updateData.startDate) updateData.startDate = new Date(updateData.startDate);
      if (updateData.endDate) updateData.endDate = new Date(updateData.endDate);

      const updatedProject = await Project.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );

      res.json({
        success: true,
        data: updatedProject
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
];

// Delete project
export const deleteProject = [
  auditLog('DELETE', 'PROJECT'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const organizationId = req.user.organizationId;

      const project = await Project.findOne({
        _id: id,
        organizationId,
        isArchived: false
      });

      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found'
        });
      }

      // Check if user is owner
      const isOwner = project.teamMembers.some(
        member => member.userId === req.user.id && member.role === 'owner'
      );

      if (!isOwner) {
        return res.status(403).json({
          success: false,
          message: 'Only project owners can delete projects'
        });
      }

      // Archive project instead of hard delete
      project.isArchived = true;
      project.archivedAt = new Date();
      await project.save();

      res.json({
        success: true,
        message: 'Project archived successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
];

// Add team member to project
export const addTeamMember = [
  auditLog('ASSIGN', 'PROJECT'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { userId, role = 'member' } = req.body;
      const organizationId = req.user.organizationId;

      const project = await Project.findOne({
        _id: id,
        organizationId,
        isArchived: false
      });

      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found'
        });
      }

      await project.addTeamMember(userId, role);

      // Create notification
      await Notification.createNotification({
        userId,
        organizationId,
        type: 'team_member_added',
        title: 'Added to Project',
        message: `You were added to the project "${project.name}"`,
        data: { projectId: project._id.toString() }
      });

      res.json({
        success: true,
        message: 'Team member added successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
];

// Remove team member from project
export const removeTeamMember = [
  auditLog('UNASSIGN', 'PROJECT'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { userId } = req.body;
      const organizationId = req.user.organizationId;

      const project = await Project.findOne({
        _id: id,
        organizationId,
        isArchived: false
      });

      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found'
        });
      }

      await project.removeTeamMember(userId);

      res.json({
        success: true,
        message: 'Team member removed successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
];
