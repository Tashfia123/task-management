import { Schema, model } from "mongoose";

const TaskSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    trim: true,
    maxlength: 2000
  },
  projectId: {
    type: Schema.Types.ObjectId,
    ref: "Project",
    required: true,
    index: true
  },
  organizationId: {
    type: String,
    required: true,
    index: true
  },
  assignedTo: {
    userId: {
      type: String,
      required: true,
      index: true
    },
    assignedAt: {
      type: Date,
      default: Date.now
    },
    assignedBy: {
      type: String,
      required: true
    }
  },
  createdBy: {
    type: String,
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ['todo', 'in_progress', 'in_review', 'completed', 'cancelled'],
    default: 'todo'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  dueDate: {
    type: Date,
    index: true
  },
  startDate: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  estimatedHours: {
    type: Number,
    min: 0
  },
  actualHours: {
    type: Number,
    min: 0,
    default: 0
  },
  dependencies: [{
    taskId: {
      type: Schema.Types.ObjectId,
      ref: "Task"
    },
    type: {
      type: String,
      enum: ['blocks', 'blocked_by', 'related_to'],
      default: 'blocks'
    }
  }],
  subtasks: [{
    title: {
      type: String,
      required: true,
      trim: true
    },
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: {
      type: Date
    }
  }],
  tags: [{
    type: String,
    trim: true
  }],
  attachments: [{
    filename: String,
    originalName: String,
    mimeType: String,
    size: Number,
    url: String,
    uploadedBy: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  comments: [{
    userId: String,
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    },
    isEdited: {
      type: Boolean,
      default: false
    }
  }],
  customFields: [{
    name: String,
    value: Schema.Types.Mixed,
    type: {
      type: String,
      enum: ['text', 'number', 'date', 'boolean', 'select']
    }
  }],
  watchers: [{
    type: String,
    index: true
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
TaskSchema.index({ projectId: 1, status: 1 });
TaskSchema.index({ organizationId: 1, status: 1 });
TaskSchema.index({ 'assignedTo.userId': 1, status: 1 });
TaskSchema.index({ createdBy: 1 });
TaskSchema.index({ dueDate: 1 });
TaskSchema.index({ priority: 1, status: 1 });
TaskSchema.index({ createdAt: -1 });

// Virtual for completion percentage
TaskSchema.virtual('completionPercentage').get(function() {
  if (this.subtasks.length === 0) {
    return this.status === 'completed' ? 100 : 0;
  }
  const completedSubtasks = this.subtasks.filter(subtask => subtask.completed).length;
  return Math.round((completedSubtasks / this.subtasks.length) * 100);
});

// Virtual for time tracking
TaskSchema.virtual('isOverdue').get(function() {
  return this.dueDate && this.dueDate < new Date() && this.status !== 'completed';
});

// Methods
TaskSchema.methods.addComment = function(userId, content) {
  this.comments.push({
    userId,
    content,
    createdAt: new Date(),
    updatedAt: new Date()
  });
  return this.save();
};

TaskSchema.methods.addWatcher = function(userId) {
  if (!this.watchers.includes(userId)) {
    this.watchers.push(userId);
  }
  return this.save();
};

TaskSchema.methods.removeWatcher = function(userId) {
  this.watchers = this.watchers.filter(watcher => watcher !== userId);
  return this.save();
};

TaskSchema.methods.addDependency = function(taskId, type = 'blocks') {
  const existingDependency = this.dependencies.find(dep => dep.taskId.toString() === taskId.toString());
  if (!existingDependency) {
    this.dependencies.push({ taskId, type });
  }
  return this.save();
};

TaskSchema.methods.removeDependency = function(taskId) {
  this.dependencies = this.dependencies.filter(dep => dep.taskId.toString() !== taskId.toString());
  return this.save();
};

// Pre-save middleware
TaskSchema.pre('save', function(next) {
  if (this.status === 'completed' && !this.completedAt) {
    this.completedAt = new Date();
  }
  next();
});

export default model("Task", TaskSchema);
