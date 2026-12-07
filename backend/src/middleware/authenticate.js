import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../utils/config.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export default asyncHandler(async (request, _response, next) => {
  const [scheme, token] = (request.get('authorization') || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Authentication required');

  let claims;
  try {
    claims = jwt.verify(token, env.accessSecret, {
      issuer: 'ipc-sales-api',
      audience: 'ipc-sales-clients',
    });
  } catch {
    throw new AppError(401, 'Invalid or expired access token');
  }

  if (claims.type !== 'access') throw new AppError(401, 'Invalid access token');
  const user = await User.findById(claims.sub);
  if (!user || !user.status) throw new AppError(401, 'Account is unavailable');
  request.user = user;
  next();
});