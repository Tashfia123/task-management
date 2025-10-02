import { Schema, model } from "mongoose";

const ProjectSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  organizationId: {
    type: String,
    required: true,
    index: true
  },
  ownerId: {
    type: String,
    required: true,
    index: true
  },
  teamMembers: [{
    userId: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ['owner', 'admin', 'member', 'viewer'],
      default: 'member'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['planning', 'active', 'on_hold', 'completed', 'cancelled'],
    default: 'planning'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  color: {
    type: String,
    default: '#667eea'
  },
  startDate: {
    type: Date
  },
  endDate: {
    type: Date
  },
  budget: {
    amount: Number,
    currency: {
      type: String,
      default: 'USD'
    }
  },
  settings: {
    allowGuestAccess: {
      type: Boolean,
      default: false
    },
    taskAssignment: {
      type: String,
      enum: ['anyone', 'team_members', 'admins_only'],
      default: 'team_members'
    },
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      inApp: {
        type: Boolean,
        default: true
      }
    }
  },
  tags: [{
    type: String,
    trim: true
  }],
  customFields: [{
    name: String,
    value: Schema.Types.Mixed,
    type: {
      type: String,
      enum: ['text', 'number', 'date', 'boolean', 'select']
    }
  }],
  isArchived: {
    type: Boolean,
    default: false
  },
  archivedAt: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
ProjectSchema.index({ organizationId: 1, status: 1 });
ProjectSchema.index({ ownerId: 1 });
ProjectSchema.index({ 'teamMembers.userId': 1 });
ProjectSchema.index({ createdAt: -1 });

// Virtual for task count
ProjectSchema.virtual('taskCount', {
  ref: 'Task',
  localField: '_id',
  foreignField: 'projectId',
  count: true
});

// Virtual for completed task count
ProjectSchema.virtual('completedTaskCount', {
  ref: 'Task',
  localField: '_id',
  foreignField: 'projectId',
  count: true,
  match: { completed: true }
});

// Methods
ProjectSchema.methods.addTeamMember = function(userId, role = 'member') {
  const existingMember = this.teamMembers.find(member => member.userId === userId);
  if (!existingMember) {
    this.teamMembers.push({ userId, role });
  }
  return this.save();
};

ProjectSchema.methods.removeTeamMember = function(userId) {
  this.teamMembers = this.teamMembers.filter(member => member.userId !== userId);
  return this.save();
};

ProjectSchema.methods.updateTeamMemberRole = function(userId, role) {
  const member = this.teamMembers.find(member => member.userId === userId);
  if (member) {
    member.role = role;
  }
  return this.save();
};

export default model("Project", ProjectSchema);
