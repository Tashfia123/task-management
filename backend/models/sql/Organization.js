import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const Organization = sequelize.define('Organization', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [2, 100]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  domain: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
    validate: {
      isUrl: true
    }
  },
  settings: {
    type: DataTypes.JSONB,
    defaultValue: {
      timezone: 'UTC',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      weekStartsOn: 'monday'
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  subscriptionPlan: {
    type: DataTypes.ENUM('free', 'basic', 'premium', 'enterprise'),
    defaultValue: 'free'
  },
  maxUsers: {
    type: DataTypes.INTEGER,
    defaultValue: 10
  },
  maxProjects: {
    type: DataTypes.INTEGER,
    defaultValue: 5
  }
}, {
  tableName: 'organizations',
  timestamps: true,
  paranoid: true // Soft delete
});

export default Organization;
