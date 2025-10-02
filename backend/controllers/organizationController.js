import Organization from '../models/sql/Organization.js';
import User from '../models/sql/User.js';
import Role from '../models/sql/Role.js';
import { auditLog } from '../middleware/auditMiddleware.js';

// Create organization
export const createOrganization = [
  auditLog('CREATE', 'ORGANIZATION'),
  async (req, res) => {
    try {
      const { name, description, domain } = req.body;
      const userId = req.user.id;

      const organization = await Organization.create({
        name,
        description,
        domain,
        ownerId: userId
      });

      // Create default roles for the organization
      const adminRole = await Role.create({
        name: 'Admin',
        description: 'Full access to organization',
        organizationId: organization.id,
        permissions: {
          createProjects: true,
          editProjects: true,
          deleteProjects: true,
          viewAllProjects: true,
          createTasks: true,
          editTasks: true,
          deleteTasks: true,
          assignTasks: true,
          viewAllTasks: true,
          inviteUsers: true,
          manageUsers: true,
          viewAllUsers: true,
          manageOrganization: true,
          viewAnalytics: true,
          manageBilling: true,
          isAdmin: true
        }
      });

      const memberRole = await Role.create({
        name: 'Member',
        description: 'Standard team member access',
        organizationId: organization.id,
        permissions: {
          createProjects: false,
          editProjects: false,
          deleteProjects: false,
          viewAllProjects: true,
          createTasks: true,
          editTasks: true,
          deleteTasks: false,
          assignTasks: false,
          viewAllTasks: true,
          inviteUsers: false,
          manageUsers: false,
          viewAllUsers: true,
          manageOrganization: false,
          viewAnalytics: false,
          manageBilling: false
        }
      });

      // Update user's organization and role
      await User.update(
        { organizationId: organization.id, roleId: adminRole.id },
        { where: { id: userId } }
      );

      res.status(201).json({
        success: true,
        data: {
          organization,
          roles: [adminRole, memberRole]
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
];

// Get organization details
export const getOrganization = async (req, res) => {
  try {
    const organizationId = req.user.organizationId;
    
    const organization = await Organization.findByPk(organizationId, {
      include: [
        {
          model: User,
          as: 'users',
          attributes: ['id', 'username', 'email', 'firstName', 'lastName', 'avatar', 'isActive']
        }
      ]
    });

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found'
      });
    }

    res.json({
      success: true,
      data: organization
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update organization
export const updateOrganization = [
  auditLog('UPDATE', 'ORGANIZATION'),
  async (req, res) => {
    try {
      const organizationId = req.user.organizationId;
      const { name, description, domain, settings } = req.body;

      const organization = await Organization.findByPk(organizationId);
      if (!organization) {
        return res.status(404).json({
          success: false,
          message: 'Organization not found'
        });
      }

      await organization.update({
        name: name || organization.name,
        description: description !== undefined ? description : organization.description,
        domain: domain || organization.domain,
        settings: { ...organization.settings, ...settings }
      });

      res.json({
        success: true,
        data: organization
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
];

// Get organization statistics
export const getOrganizationStats = async (req, res) => {
  try {
    const organizationId = req.user.organizationId;

    const [
      totalUsers,
      activeUsers,
      totalProjects,
      activeProjects
    ] = await Promise.all([
      User.count({ where: { organizationId } }),
      User.count({ where: { organizationId, isActive: true } }),
      // These would come from MongoDB Project model
      0, // Placeholder for now
      0  // Placeholder for now
    ]);

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
          inactive: totalUsers - activeUsers
        },
        projects: {
          total: totalProjects,
          active: activeProjects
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
