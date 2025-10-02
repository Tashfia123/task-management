import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const Role = sequelize.define('Role', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [2, 50]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  permissions: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {
      // Project permissions
      createProjects: false,
      editProjects: false,
      deleteProjects: false,
      viewAllProjects: false,
      
      // Task permissions
      createTasks: true,
      editTasks: false,
      deleteTasks: false,
      assignTasks: false,
      viewAllTasks: false,
      
      // User permissions
      inviteUsers: false,
      manageUsers: false,
      viewAllUsers: false,
      
      // Organization permissions
      manageOrganization: false,
      viewAnalytics: false,
      manageBilling: false,
      
      // Admin permissions
      isAdmin: false,
      isSuperAdmin: false
    }
  },
  organizationId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'organizations',
      key: 'id'
    }
  },
  isSystemRole: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'roles',
  timestamps: true,
  paranoid: true
});

export default Role;
