import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';
import { protect } from './middlewares/auth.middleware.js';
import { authLimiter } from './middlewares/rateLimiter.middleware.js';
import { errorHandler } from './middlewares/errorHandler.middleware.js';
import * as authCtrl from './controllers/auth.controller.js';
import * as sessionCtrl from './controllers/session.controller.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

// Rotas de Autenticação Local & OAuth
app.post('/api/auth/register', authLimiter, authCtrl.register);
app.post('/api/auth/login', authLimiter, authCtrl.login);
app.post('/api/auth/refresh', authCtrl.refresh);
app.post('/api/auth/logout', protect, authCtrl.logout);
app.post('/api/auth/forgot-password', authCtrl.forgotPassword);
app.post('/api/auth/reset-password', authCtrl.resetPassword);
app.post('/api/auth/google', authCtrl.googleLogin);
app.post('/api/auth/github', authCtrl.githubLogin);
app.get('/api/auth/me', protect, authCtrl.getMe);
app.get('/api/auth/config', authCtrl.getPublicConfig);
app.get('/api/audit-logs', protect, authCtrl.getAuditLogs);

// Rotas de Sessão Multidispositivo
app.get('/api/sessions', protect, sessionCtrl.listSessions);
app.post('/api/sessions/revoke', protect, sessionCtrl.revokeSession);
app.post('/api/sessions/revoke-all', protect, sessionCtrl.revokeAll);

app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  const startServer = async () => {
    await connectDB();
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log(`🚀 AuthVault rodando na porta ${PORT}`));
  };
  startServer();
}

export { app };