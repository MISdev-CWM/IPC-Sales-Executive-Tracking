import { createHash, randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from './config.js';
import RefreshToken from '../models/RefreshToken.js';

export const hashToken = (token) => createHash('sha256').update(token).digest('hex');

export async function issueTokenPair(user) {
  const accessToken = jwt.sign(
    { sub: user.id, role: user.role, type: 'access' },
    env.accessSecret,
    { expiresIn: '15m', issuer: 'ipc-sales-api', audience: 'ipc-sales-clients' },
  );
  const refreshToken = jwt.sign(
    { sub: user.id, jti: randomUUID(), type: 'refresh' },
    env.refreshSecret,
    { expiresIn: '30d', issuer: 'ipc-sales-api', audience: 'ipc-sales-clients' },
  );
  const decoded = jwt.decode(refreshToken);

  await RefreshToken.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(decoded.exp * 1000),
  });

  return { accessToken, refreshToken };
}