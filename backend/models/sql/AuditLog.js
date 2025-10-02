import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const AuditLog = sequelize.define('AuditLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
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
  action: {
    type: DataTypes.ENUM(
      'CREATE', 'READ', 'UPDATE', 'DELETE', 
      'LOGIN', 'LOGOUT', 'REGISTER',
      'INVITE', 'REMOVE', 'ASSIGN', 'UNASSIGN',
      'UPLOAD', 'DOWNLOAD', 'EXPORT'
    ),
    allowNull: false
  },
  resource: {
    type: DataTypes.ENUM(
      'USER', 'ORGANIZATION', 'ROLE', 'PROJECT', 
      'TASK', 'TEAM', 'FILE', 'AUTH'
    ),
    allowNull: false
  },
  resourceId: {
    type: DataTypes.STRING,
    allowNull: true
  },
  details: {
    type: DataTypes.JSONB,
    allowNull: true
  },
  ipAddress: {
    type: DataTypes.INET,
    allowNull: true
  },
  userAgent: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  metadata: {
    type: DataTypes.JSONB,
    allowNull: true
  }
}, {
  tableName: 'audit_logs',
  timestamps: true,
  indexes: [
    {
      fields: ['userId']
    },
    {
      fields: ['organizationId']
    },
    {
      fields: ['action']
    },
    {
      fields: ['resource']
    },
    {
      fields: ['createdAt']
    }
  ]
});

export default AuditLog;
