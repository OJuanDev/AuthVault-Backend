import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { redisClient } from '../config/redis.js';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 Minutos
  max: 20, // Limite por IP
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args) => redisClient.sendCommand(args),
  }),
  message: { message: 'Muitas requisições originadas deste IP, tente novamente mais tarde.' }
});