import { cryptoUtils } from '../utils/crypto.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { redisClient } from '../config/redis.js';

export const createSession = async ({ userId, userAgent, ipAddress }) => {
  const token = cryptoUtils.generateRandomToken();
  const familyId = cryptoUtils.generateRandomToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 Dias

  await RefreshToken.create({
    userId, token, familyId, userAgent, ipAddress, expiresAt
  });

  // Salva no whitelist do Redis para checagem rápida de sessões ativas
  await redisClient.sAdd(`user_sessions:${userId}`, token);
  
  return { token, familyId };
};

export const rotateSession = async (oldToken, userAgent, ipAddress) => {
  const session = await RefreshToken.findOne({ token: oldToken });
  if (!session || session.isRevoked) throw new Error('SessionInvalid');

  // Detecção de Reuso de Refresh Token (Roubo de Token)
  if (session.isUsed) {
    await revokeAllUserSessions(session.userId);
    throw new Error('TokenReuseDetected');
  }

  session.isUsed = true;
  await session.save();

  await redisClient.sRem(`user_sessions:${session.userId}`, oldToken);

  const newToken = cryptoUtils.generateRandomToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    userId: session.userId,
    token: newToken,
    familyId: session.familyId,
    userAgent,
    ipAddress,
    expiresAt
  });

  await redisClient.sAdd(`user_sessions:${session.userId}`, newToken);
  return newToken;
};

export const revokeSession = async (token, userId) => {
  await RefreshToken.updateOne({ token }, { isRevoked: true });
  await redisClient.sRem(`user_sessions:${userId}`, token);
};

export const revokeAllUserSessions = async (userId) => {
  await RefreshToken.updateMany({ userId }, { isRevoked: true });
  await redisClient.del(`user_sessions:${userId}`);
};

export const getActiveSessions = async (userId) => {
  return RefreshToken.find({ userId, isUsed: false, isRevoked: false });
};