import { verifyAccessToken } from '../services/jwt.service.js';
import { redisClient } from '../config/redis.js';

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Acesso negado. Token não fornecido.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    //Validar se a sessão raiz foi inteiramente revogada por segurança externa
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token inválido ou expirado.' });
  }
};