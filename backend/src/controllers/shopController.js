import * as shopService from '../services/shopService.js';

export async function listShops(_request, response) {
  response.json({ shops: await shopService.listShops() });
}

export async function createShop(request, response) {
  const shop = await shopService.createShop(request.validated.body);
  response.status(201).json({ shop });
}

export async function updateShop(request, response) {
  const shop = await shopService.updateShop(request.validated.params.id, request.validated.body);
  response.json({ shop });
}

export async function deleteShop(request, response) {
  await shopService.deleteShop(request.validated.params.id);
  response.status(204).end();
}
