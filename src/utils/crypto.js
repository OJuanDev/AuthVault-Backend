import crypto from 'crypto';
export const cryptoUtils = {
  generateRandomToken: () => crypto.randomBytes(40).toString('hex'),
  hashToken: (token) => crypto.createHash('sha256').update(token).digest('hex')
};