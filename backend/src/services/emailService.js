import nodemailer from 'nodemailer';
import { env } from '../utils/config.js';

const transporter = nodemailer.createTransport({
  host: env.smtpHost,
  port: env.smtpPort,
  secure: env.smtpSecure,
  requireTLS: !env.smtpSecure,
  auth: {
    user: env.smtpUser,
    pass: env.smtpPassword,
  },
});

export async function sendPasswordResetEmail(email, token) {
  await transporter.sendMail({
    from: env.smtpFrom,
    to: email,
    subject: 'Reset your IPC Sales Tracking password',
    text: `Use this 10-digit password reset OTP within 30 minutes:\n\n${token}\n\nSubmit it in the "token" field with your new password to POST /api/auth/reset-password. If you did not request this, you can ignore this email.`,
  });
}
