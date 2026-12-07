import User, { USER_ROLES } from '../models/User.js';
import RefreshToken from '../models/RefreshToken.js';
import AppError from '../utils/AppError.js';

function canManage(actor, target) {
  if (actor.role === USER_ROLES.SUPER_ADMIN) return true;
  if (actor.role === USER_ROLES.ADMIN) {
    return target.role === USER_ROLES.SALES_EXECUTIVE && String(target.createdBy) === String(actor._id);
  }
  return String(target._id) === String(actor._id);
}

async function findAccessibleUser(actor, userId) {
  const target = await User.findById(userId);
  if (!target || !canManage(actor, target)) throw new AppError(404, 'User not found');
  return target;
}

export async function listUsers(actor, query) {
  const filters = [];
  if (actor.role === USER_ROLES.ADMIN) {
    if (query.role && query.role !== USER_ROLES.SALES_EXECUTIVE) {
      throw new AppError(403, 'Admins may list Sales Executives only');
    }
    filters.push({ role: USER_ROLES.SALES_EXECUTIVE }, { createdBy: actor._id });
  }
  if (query.role) filters.push({ role: query.role });
  if (query.status !== undefined) filters.push({ status: query.status === 'true' });
  if (query.search) {
    const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(escaped, 'i');
    filters.push({ $or: [{ fullName: pattern }, { employeeId: pattern }] });
  }

  const filter = filters.length ? { $and: filters } : {};
  const skip = (query.page - 1) * query.limit;
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(query.limit),
    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      pages: Math.ceil(total / query.limit),
    },
  };
}

export async function getUser(actor, userId) {
  return findAccessibleUser(actor, userId);
}

export async function updateUser(actor, userId, changes) {
  const target = await findAccessibleUser(actor, userId);
  const isSelf = String(actor._id) === String(target._id);
  if (isSelf && Object.hasOwn(changes, 'employeeId')) {
    throw new AppError(403, 'You cannot change your own Employee ID');
  }
  if (changes.email === '') changes.email = undefined;
  Object.assign(target, changes);
  await target.save();
  return target;
}

export async function updateUserStatus(actor, userId, status) {
  const target = await findAccessibleUser(actor, userId);
  if (String(actor._id) === String(target._id)) throw new AppError(403, 'You cannot change your own account status');
  target.status = status;
  await target.save();
  if (!status) {
    await RefreshToken.updateMany({ userId: target._id, revokedAt: null }, { $set: { revokedAt: new Date() } });
  }
  return target;
}

export async function deleteUser(actor, userId) {
  if (actor.role !== USER_ROLES.SUPER_ADMIN) throw new AppError(403, 'Only Super Admins may delete users');
  if (String(actor._id) === String(userId)) throw new AppError(403, 'You cannot delete your own account');
  const target = await User.findByIdAndDelete(userId);
  if (!target) throw new AppError(404, 'User not found');
  await RefreshToken.deleteMany({ userId: target._id });
}