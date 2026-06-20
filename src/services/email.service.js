import nodemailer from 'nodemailer';
import { config } from '../config/index.js';

const transporter = nodemailer.createTransport({
  host: config.SMTP_HOST,
  port: config.SMTP_PORT,
  auth: { user: config.SMTP_USER, pass: config.SMTP_PASS }
});

export const sendResetPasswordEmail = async (email, token) => {
  if (config.NODE_ENV === 'test') return;
  const url = `http://localhost:${config.PORT}/api/auth/reset-password?token=${token}`;
  await transporter.sendMail({
    from: config.FROM_EMAIL,
    to: email,
    subject: 'Recuperação de Senha — AuthVault',
    html: `<p>Você solicitou a alteração da sua senha. Clique <a href="${url}">aqui</a> para prosseguir.</p>`
  });
};