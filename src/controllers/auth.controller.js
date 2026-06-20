import * as oauthService from '../services/oauth.service.js';
import { User } from '../models/User.js';
import { AuditLog } from '../models/AuditLog.js';
import * as sessionService from '../services/session.service.js';
import { generateAccessToken } from '../services/jwt.service.js';
import { registerSchema, loginSchema } from '../utils/validators.js';
import { cryptoUtils } from '../utils/crypto.js';
import { sendResetPasswordEmail } from '../services/email.service.js';
import useragent from 'useragent';

export const googleLogin = async (req, res, next) => {
  const meta = getMeta(req);
  try {
    const { idToken } = req.body;
    const profile = await oauthService.verifyGoogleToken(idToken);
    
    let user = await User.findOne({ 
      $or: [{ email: profile.email }, { 'providers.provider': 'google', 'providers.providerId': profile.providerId }] 
    });

    if (!user) {
      user = await User.create({ 
        name: profile.name, 
        email: profile.email, 
        providers: [{ provider: 'google', providerId: profile.providerId }] 
      });
    }

    const { token } = await sessionService.createSession({ userId: user._id, ...meta });
    const accessToken = generateAccessToken({ userId: user._id });

    res.cookie('refreshToken', token, { httpOnly: true, secure: true, sameSite: 'strict' });
    return res.json({ accessToken });
  } catch (error) { next(error); }
};

export const githubLogin = async (req, res, next) => {
  const meta = getMeta(req);
  try {
    const { code } = req.body;
    const profile = await oauthService.getGithubUser(code);

    let user = await User.findOne({ 
      $or: [{ email: profile.email }, { 'providers.provider': 'github', 'providers.providerId': profile.providerId }] 
    });

    if (!user) {
        user = await User.create({ 
          name: profile.name, 
          email: profile.email, 
          providers: [{ provider: 'github', providerId: profile.providerId }] 
        });
    }

    const { token } = await sessionService.createSession({ userId: user._id, ...meta });
    const accessToken = generateAccessToken({ userId: user._id });

    res.cookie('refreshToken', token, { httpOnly: true, secure: true, sameSite: 'strict' });
    return res.json({ accessToken });
  } catch (error) { next(error); }
};

const getMeta = (req) => {
  const agent = useragent.parse(req.headers['user-agent']);
  return {
    ipAddress: req.ip || req.headers['x-forwarded-for'],
    userAgent: agent.toString()
  };
};

export const register = async (req, res, next) => {
  try {
    const validated = registerSchema.parse(req.body);
    const existingUser = await User.findOne({ email: validated.email });
    if (existingUser) return res.status(400).json({ message: 'E-mail já cadastrado.' });

    const user = await User.create(validated);
    return res.status(201).json({ id: user._id, name: user.name, email: user.email });
  } catch (error) { next(error); }
};

export const login = async (req, res, next) => {
  const meta = getMeta(req);
  try {
    const validated = loginSchema.parse(req.body);
    const user = await User.findOne({ email: validated.email });

    if (!user || !(await user.comparePassword(validated.password))) {
      await AuditLog.create({ action: 'LOGIN', status: 'failed', ...meta, details: { email: validated.email } });
      return res.status(401).json({ message: 'Credenciais inválidas.' });
    }

    const { token } = await sessionService.createSession({ userId: user._id, ...meta });
    const accessToken = generateAccessToken({ userId: user._id });

    await AuditLog.create({ userId: user._id, action: 'LOGIN', status: 'success', ...meta });

    res.cookie('refreshToken', token, { httpOnly: true, secure: true, sameSite: 'strict' });
    return res.json({ accessToken });
  } catch (error) { next(error); }
};

export const refresh = async (req, res, next) => {
  const meta = getMeta(req);
  const token = req.cookies?.refreshToken || req.body.refreshToken;
  if (!token) return res.status(400).json({ message: 'Refresh token ausente.' });

  try {
    const newToken = await sessionService.rotateSession(token, meta.userAgent, meta.ipAddress);
    const session = await RefreshToken.findOne({ token: newToken });
    const accessToken = generateAccessToken({ userId: session.userId });

    res.cookie('refreshToken', newToken, { httpOnly: true, secure: true, sameSite: 'strict' });
    return res.json({ accessToken });
  } catch (error) {
    if (error.message === 'TokenReuseDetected') {
      return res.status(403).json({ message: 'Brecha de segurança detectada. Todas as sessões foram invalidadas.' });
    }
    return res.status(401).json({ message: 'Sessão inválida ou expirada.' });
  }
};

export const logout = async (req, res, next) => {
  const token = req.cookies?.refreshToken || req.body.refreshToken;
  if (token) await sessionService.revokeSession(token, req.user?.userId);
  res.clearCookie('refreshToken');
  return res.sendStatus(204);
};

export const forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(200).json({ message: 'Se o email existir, as instruções foram enviadas.' });

    const rawToken = cryptoUtils.generateRandomToken();
    user.passwordResetToken = cryptoUtils.hashToken(rawToken);
    user.passwordResetExpires = Date.now() + 3600000; // 1 Hora
    await user.save();

    await sendResetPasswordEmail(user.email, rawToken);
    return res.json({ message: 'Instruções enviadas com sucesso.' });
  } catch (error) { next(error); }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    const hashed = cryptoUtils.hashToken(token);

    const user = await User.findOne({
      passwordResetToken: hashed,
      passwordResetExpires: { $gt: Date.now() }
    });

    if (!user) return res.status(400).json({ message: 'Token inválido ou expirado.' });

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    await sessionService.revokeAllUserSessions(user._id);
    return res.json({ message: 'Senha atualizada com sucesso. Faça login novamente.' });
  } catch (error) { next(error); }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    return res.json(user);
  } catch (error) { next(error); }
};

export const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .limit(20);
    return res.json(logs);
  } catch (error) { next(error); }
};

export const getPublicConfig = async (req, res, next) => {
  return res.json({
    googleClientId: process.env.GOOGLE_CLIENT_ID,
    githubClientId: process.env.GITHUB_CLIENT_ID
  });
};