import jwt from 'jsonwebtoken';
import fs from 'fs';
import { config } from '../config/index.js';

let privateKey, publicKey;
if (config.NODE_ENV !== 'test') {
  privateKey = fs.readFileSync(config.JWT_PRIVATE_KEY_PATH, 'utf8');
  publicKey = fs.readFileSync(config.JWT_PUBLIC_KEY_PATH, 'utf8');
} else {
  // Fallbacks mockados rápidos para ambiente de teste isolado
  privateKey = 'test_secret_private_key_stub';
  publicKey = 'test_secret_private_key_stub';
}

export const generateAccessToken = (payload) => {
  const algorithm = config.NODE_ENV === 'test' ? 'HS256' : 'RS256';
  return jwt.sign(payload, privateKey, { algorithm, expiresIn: config.JWT_ACCESS_EXPIRATION });
};

export const verifyAccessToken = (token) => {
  const algorithm = config.NODE_ENV === 'test' ? 'HS256' : 'RS256';
  return jwt.verify(token, publicKey, { algorithms: [algorithm] });
};