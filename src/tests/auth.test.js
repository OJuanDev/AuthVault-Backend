import { jest } from '@jest/globals'; 
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

jest.unstable_mockModule('../config/redis.js', () => ({
  redisClient: {
    sendCommand: jest.fn().mockResolvedValue('1'),
    sAdd: jest.fn().mockResolvedValue(1),
    sRem: jest.fn().mockResolvedValue(1),
    del: jest.fn().mockResolvedValue(1),
  },
}));

jest.unstable_mockModule('../middlewares/rateLimiter.middleware.js', () => ({
  authLimiter: (req, res, next) => next(),
}));

const { app } = await import('../app.js');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('🔒 Suite de Testes de Autenticação — AuthVault', () => {
  it('Deve registrar um novo usuário com sucesso', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'John Doe',
        email: 'john@authvault.local',
        password: 'SuperSecurePassword123'
      });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('id');
  });

  it('Não deve permitir logins com credenciais incorretas', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'john@authvault.local',
        password: 'WrongPassword'
      });
    expect(res.statusCode).toEqual(401);
  });
});