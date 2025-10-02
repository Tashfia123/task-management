import Project from '../models/mongodb/Project.js';
import Task from '../models/mongodb/Task.js';
import User from '../models/sql/User.js';

// Get dashboard analytics
export const getDashboardAnalytics = async (req, res) => {
  try {
    const organizationId = req.user.organizationId;
    const userId = req.user.id;

    // Get user's role to determine data access
    const user = await User.findByPk(userId);
    const canViewAllData = user.role?.permissions?.viewAllTasks || user.role?.permissions?.isAdmin;

    // Base query for user's accessible data
    const baseQuery = canViewAllData ? { organizationId } : { organizationId, $or: [
      { createdBy: userId },
      { 'assignedTo.userId': userId },
      { watchers: userId }
    ]};

    // Get project statistics
    const projectStats = await Project.aggregate([
      { $match: { organizationId, isArchived: false } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get task statistics
    const taskStats = await Task.aggregate([
      { $match: baseQuery },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get priority distribution
    const priorityStats = await Task.aggregate([
      { $match: baseQuery },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get overdue tasks
    const overdueTasks = await Task.countDocuments({
      ...baseQuery,
      dueDate: { $lt: new Date() },
      status: { $nin: ['completed', 'cancelled'] }
    });

    // Get tasks due this week
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const tasksDueThisWeek = await Task.countDocuments({
      ...baseQuery,
      dueDate: { $gte: weekStart, $lt: weekEnd },
      status: { $nin: ['completed', 'cancelled'] }
    });

    // Get completion rate for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const completedTasksLast30Days = await Task.countDocuments({
      ...baseQuery,
      status: 'completed',
      completedAt: { $gte: thirtyDaysAgo }
    });

    const totalTasksLast30Days = await Task.countDocuments({
      ...baseQuery,
      createdAt: { $gte: thirtyDaysAgo }
    });

    const completionRate = totalTasksLast30Days > 0 
      ? Math.round((completedTasksLast30Days / totalTasksLast30Days) * 100)
      : 0;

    // Get recent activity
    const recentTasks = await Task.find(baseQuery)
      .populate('projectId', 'name color')
      .sort({ updatedAt: -1 })
      .limit(10)
      .select('title status priority dueDate projectId updatedAt');

    res.json({
      success: true,
      data: {
        projects: {
          byStatus: projectStats.reduce((acc, stat) => {
            acc[stat._id] = stat.count;
            return acc;
          }, {}),
          total: projectStats.reduce((sum, stat) => sum + stat.count, 0)
        },
        tasks: {
          byStatus: taskStats.reduce((acc, stat) => {
            acc[stat._id] = stat.count;
            return acc;
          }, {}),
          byPriority: priorityStats.reduce((acc, stat) => {
            acc[stat._id] = stat.count;
            return acc;
          }, {}),
          total: taskStats.reduce((sum, stat) => sum + stat.count, 0),
          overdue: overdueTasks,
          dueThisWeek: tasksDueThisWeek
        },
        performance: {
          completionRate,
          completedLast30Days: completedTasksLast30Days
        },
        recentActivity: recentTasks
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get project analytics
export const getProjectAnalytics = async (req, res) => {
  try {
    const { projectId } = req.params;
    const organizationId = req.user.organizationId;

    // Verify project access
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

    // Get task statistics for the project
    const taskStats = await Task.aggregate([
      { $match: { projectId: project._id, organizationId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalHours: { $sum: '$actualHours' }
        }
      }
    ]);

    // Get priority distribution
    const priorityStats = await Task.aggregate([
      { $match: { projectId: project._id, organizationId } },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get completion timeline (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const completionTimeline = await Task.aggregate([
      {
        $match: {
          projectId: project._id,
          organizationId,
          status: 'completed',
          completedAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$completedAt' },
            month: { $month: '$completedAt' },
            day: { $dayOfMonth: '$completedAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Get team performance
    const teamPerformance = await Task.aggregate([
      { $match: { projectId: project._id, organizationId } },
      {
        $group: {
          _id: '$assignedTo.userId',
          totalTasks: { $sum: 1 },
          completedTasks: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          totalHours: { $sum: '$actualHours' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        project: {
          name: project.name,
          status: project.status,
          startDate: project.startDate,
          endDate: project.endDate
        },
        tasks: {
          byStatus: taskStats.reduce((acc, stat) => {
            acc[stat._id] = {
              count: stat.count,
              totalHours: stat.totalHours
            };
            return acc;
          }, {}),
          byPriority: priorityStats.reduce((acc, stat) => {
            acc[stat._id] = stat.count;
            return acc;
          }, {})
        },
        timeline: completionTimeline,
        teamPerformance
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get user performance analytics
export const getUserPerformance = async (req, res) => {
  try {
    const { userId } = req.params;
    const organizationId = req.user.organizationId;

    // Get user's tasks
    const userTasks = await Task.find({
      'assignedTo.userId': userId,
      organizationId
    });

    // Calculate performance metrics
    const totalTasks = userTasks.length;
    const completedTasks = userTasks.filter(task => task.status === 'completed').length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Get average completion time
    const completedTasksWithTime = userTasks.filter(task => 
      task.status === 'completed' && task.completedAt && task.createdAt
    );

    const avgCompletionTime = completedTasksWithTime.length > 0
      ? completedTasksWithTime.reduce((sum, task) => {
          const timeDiff = task.completedAt - task.createdAt;
          return sum + timeDiff;
        }, 0) / completedTasksWithTime.length
      : 0;

    // Get tasks by priority
    const tasksByPriority = userTasks.reduce((acc, task) => {
      acc[task.priority] = (acc[task.priority] || 0) + 1;
      return acc;
    }, {});

    // Get overdue tasks
    const overdueTasks = userTasks.filter(task => 
      task.dueDate && task.dueDate < new Date() && task.status !== 'completed'
    ).length;

    res.json({
      success: true,
      data: {
        userId,
        metrics: {
          totalTasks,
          completedTasks,
          completionRate,
          overdueTasks,
          avgCompletionTime: Math.round(avgCompletionTime / (1000 * 60 * 60 * 24)) // in days
        },
        distribution: {
          byPriority: tasksByPriority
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
