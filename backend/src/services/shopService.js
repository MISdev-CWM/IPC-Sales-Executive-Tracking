import Shop from '../models/Shop.js';
import AppError from '../utils/AppError.js';

export async function listShops() {
  return Shop.find().sort({ name: 1, _id: 1 });
}

export async function createShop(details) {
  return Shop.create(details);
}

export async function updateShop(shopId, changes) {
  const shop = await Shop.findById(shopId);
  if (!shop) throw new AppError(404, 'Shop not found');
  Object.assign(shop, changes);
  await shop.save();
  return shop;
}

export async function deleteShop(shopId) {
  const shop = await Shop.findByIdAndDelete(shopId);
  if (!shop) throw new AppError(404, 'Shop not found');
}
