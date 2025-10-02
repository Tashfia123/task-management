import { Schema, model } from "mongoose";

const AuditLogSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  action: {
    type: String,
    required: true,
    enum: ['CREATE', 'READ', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'REGISTER']
  },
  resource: {
    type: String,
    required: true,
    enum: ['USER', 'TASK', 'AUTH']
  },
  resourceId: {
    type: String,
  },
  details: {
    type: Object,
  },
  ipAddress: {
    type: String,
  },
  userAgent: {
    type: String,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

export default model("AuditLog", AuditLogSchema);
