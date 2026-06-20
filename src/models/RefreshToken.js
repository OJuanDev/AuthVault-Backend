import { Schema, model } from 'mongoose';

const refreshTokenSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  token: { type: String, required: true, unique: true },
  familyId: { type: String, required: true }, // Rotação segura (Token Family)
  isUsed: { type: Boolean, default: false },
  isRevoked: { type: Boolean, default: false },
  userAgent: String,
  ipAddress: String,
  expiresAt: { type: Date, required: true }
}, { timestamps: true });

refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL nativo do Mongo

export const RefreshToken = model('RefreshToken', refreshTokenSchema);