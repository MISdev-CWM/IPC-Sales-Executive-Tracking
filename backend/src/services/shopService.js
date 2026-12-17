import Shop from '../models/Shop.js';
import User, { USER_ROLES } from '../models/User.js';
import AppError from '../utils/AppError.js';

async function populateExecutives(shop) {
  return shop.populate('assignedExecutives', 'fullName employeeId status role');
}

async function validateExecutives(executiveIds) {
  if (!executiveIds) return;
  const uniqueIds = [...new Set(executiveIds.map(String))];
  const executives = await User.find({
    _id: { $in: uniqueIds },
    role: USER_ROLES.SALES_EXECUTIVE,
    status: true,
  }).select('_id');
  if (executives.length !== uniqueIds.length) {
    throw new AppError(400, 'Every assigned executive must be an active sales executive');
  }
  return uniqueIds;
}

export async function listShops() {
  return Shop.find()
    .populate('assignedExecutives', 'fullName employeeId status role')
    .sort({ name: 1, _id: 1 });
}

export async function createShop(details) {
  details.assignedExecutives = await validateExecutives(details.assignedExecutives) || [];
  const shop = await Shop.create(details);
  return populateExecutives(shop);
}

export async function updateShop(shopId, changes) {
  const shop = await Shop.findById(shopId);
  if (!shop) throw new AppError(404, 'Shop not found');
  if (Object.hasOwn(changes, 'assignedExecutives')) {
    changes.assignedExecutives = await validateExecutives(changes.assignedExecutives);
  }
  Object.assign(shop, changes);
  await shop.save();
  return populateExecutives(shop);
}

export async function deleteShop(shopId) {
  const shop = await Shop.findByIdAndDelete(shopId);
  if (!shop) throw new AppError(404, 'Shop not found');
}
