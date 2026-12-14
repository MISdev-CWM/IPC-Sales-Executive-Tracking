import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import jwt from 'jsonwebtoken';
import BootstrapLock from '../models/BootstrapLock.js';
import PasswordResetToken from '../models/PasswordResetToken.js';
import RefreshToken from '../models/RefreshToken.js';
import User, { USER_ROLES } from '../models/User.js';
import { env } from '../utils/config.js';
import AppError from '../utils/AppError.js';
import { hashToken, issueTokenPair } from '../utils/tokens.js';
import { sendPasswordResetEmail } from './emailService.js';

const normalizeIdentifier = (identifier) => identifier.includes('@')
  ? { email: identifier.trim().toLowerCase() }
  : { employeeId: identifier.trim().toUpperCase() };

const hashPasswordResetOtp = (otp) => createHmac('sha256', env.accessSecret).update(otp).digest('hex');

export async function registerUser(actor, data) {
  if (actor.role === USER_ROLES.SUPER_ADMIN) {
    if (![USER_ROLES.ADMIN, USER_ROLES.SALES_EXECUTIVE].includes(data.role)) {
      throw new AppError(403, 'Super Admins may register Admins or Sales Executives');
    }
  } else if (actor.role === USER_ROLES.ADMIN) {
    if (data.role !== USER_ROLES.SALES_EXECUTIVE) {
      throw new AppError(403, 'Admins may register Sales Executives only');
    }
  } else {
    throw new AppError(403, 'You cannot register users');
  }

  return User.create({ ...data, createdBy: actor._id });
}

export async function createInitialSuperAdmin(data, providedProof) {
  const supplied = String(providedProof || '').trim();
  const derivedProof = createHmac('sha256', env.accessSecret)
    .update('ipc-sales:initial-super-admin:v1')
    .digest('hex');

  const suppliedBuffer = Buffer.from(supplied);
  const secretBuffer = Buffer.from(env.accessSecret);
  const derivedBuffer = Buffer.from(derivedProof);
  const suppliedDerivedBuffer = Buffer.from(supplied);

  const matchesSecret = suppliedBuffer.length === secretBuffer.length
    && timingSafeEqual(suppliedBuffer, secretBuffer);
  const matchesDerived = suppliedDerivedBuffer.length === derivedBuffer.length
    && timingSafeEqual(suppliedDerivedBuffer, derivedBuffer);

  if (!matchesSecret && !matchesDerived) {
    throw new AppError(401, 'Invalid initialization proof');
  }

  try {
    await BootstrapLock.create({ key: 'initial-super-admin' });
  } catch (error) {
    if (error?.code === 11000) throw new AppError(409, 'Initial Super Admin has already been created');
    throw error;
  }

  let userCreated = false;
  try {
    if (await User.exists({ role: USER_ROLES.SUPER_ADMIN })) {
      await BootstrapLock.updateOne({ key: 'initial-super-admin' }, { completedAt: new Date() });
      throw new AppError(409, 'A Super Admin already exists');
    }

    const user = await User.create({ ...data, role: USER_ROLES.SUPER_ADMIN, createdBy: null });
    userCreated = true;
    await BootstrapLock.updateOne({ key: 'initial-super-admin' }, { completedAt: new Date() });
    return user;
  } catch (error) {
    if (!userCreated) await BootstrapLock.deleteOne({ key: 'initial-super-admin', completedAt: null });
    throw error;
  }
}

export async function login(identifier, password) {
  const user = await User.findOne(normalizeIdentifier(identifier)).select('+password');
  if (!user || !(await user.verifyPassword(password))) throw new AppError(401, 'Invalid credentials');
  if (!user.status) throw new AppError(403, 'This account is deactivated');

  return { user, ...(await issueTokenPair(user)) };
}

export async function requestPasswordReset(email) {
  const genericResponse = {
    message: 'If an account exists for this email, password reset instructions will be sent.',
  };
  const user = await User.findOne({ email }).select('_id email');
  if (!user) return genericResponse;

  const otp = randomInt(0, 10_000_000_000).toString().padStart(10, '0');
  const tokenHash = hashPasswordResetOtp(otp);
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  await PasswordResetToken.findOneAndUpdate(
    { userId: user._id },
    { $set: { tokenHash, expiresAt } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  try {
    await sendPasswordResetEmail(user.email, otp);
  } catch (error) {
    await PasswordResetToken.deleteOne({ userId: user._id, tokenHash });
    console.error('Password reset email delivery failed', error);
  }

  return genericResponse;
}

export async function resetPassword(token, password) {
  const resetToken = await PasswordResetToken.findOneAndDelete({
    tokenHash: hashPasswordResetOtp(token),
    expiresAt: { $gt: new Date() },
  });
  if (!resetToken) throw new AppError(400, 'Invalid or expired password reset token');

  const user = await User.findById(resetToken.userId);
  if (!user) throw new AppError(400, 'Invalid or expired password reset token');

  user.password = password;
  await user.save();
  await RefreshToken.updateMany(
    { userId: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
  await PasswordResetToken.deleteMany({ userId: user._id });
}

export async function refreshSession(rawToken) {
  let claims;
  try {
    claims = jwt.verify(rawToken, env.refreshSecret, {
      issuer: 'ipc-sales-api',
      audience: 'ipc-sales-clients',
    });
  } catch {
    throw new AppError(401, 'Invalid or expired refresh token');
  }
  if (claims.type !== 'refresh') throw new AppError(401, 'Invalid refresh token');

  const now = new Date();
  const oldToken = await RefreshToken.findOneAndUpdate({
    userId: claims.sub,
    tokenHash: hashToken(rawToken),
    revokedAt: null,
    expiresAt: { $gt: now },
  }, { $set: { revokedAt: now } }, { new: true });
  if (!oldToken) throw new AppError(401, 'Refresh token has been revoked or used');

  const user = await User.findById(claims.sub);
  if (!user || !user.status) throw new AppError(401, 'Account is unavailable');
  return { user, ...(await issueTokenPair(user)) };
}

export async function logout(userId, rawToken) {
  const filter = { userId, revokedAt: null };
  if (rawToken) filter.tokenHash = hashToken(rawToken);
  await RefreshToken.updateMany(filter, { $set: { revokedAt: new Date() } });
}