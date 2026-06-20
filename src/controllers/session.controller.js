import * as sessionService from '../services/session.service.js';

export const listSessions = async (req, res, next) => {
  const sessions = await sessionService.getActiveSessions(req.user.userId);
  return res.json(sessions.map(s => ({ 
    token: s.token, 
    device: s.userAgent, 
    ip: s.ipAddress, 
    lastActive: s.createdAt 
  })));
};

export const revokeSession = async (req, res, next) => {
  await sessionService.revokeSession(req.body.token, req.user.userId);
  return res.sendStatus(204);
};

export const revokeAll = async (req, res, next) => {
  await sessionService.revokeAllUserSessions(req.user.userId);
  return res.sendStatus(204);
};