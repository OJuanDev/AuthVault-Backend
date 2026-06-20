import { createClient } from 'redis';
import { config } from './index.js';

const redisClient = createClient({ url: config.REDIS_URL });

redisClient.on('error', (err) => console.error('❌ Erro no Cliente Redis', err));

if (config.NODE_ENV !== 'test') {
  await redisClient.connect().then(() => console.log('🔴 Redis conectado com sucesso.'));
}

export { redisClient };