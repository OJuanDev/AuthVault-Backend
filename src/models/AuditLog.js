import { Schema, model } from 'mongoose';

const auditLogSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true },
  status: { type: String, enum: ['success', 'failed'], required: true },
  ipAddress: String,
  userAgent: String,
  details: Schema.Types.Mixed
}, { timestamps: true });

export const AuditLog = model('AuditLog', auditLogSchema);