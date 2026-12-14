import { Router } from 'express';
import * as shopController from '../controllers/shopController.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import { USER_ROLES } from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createShopSchema, updateShopSchema, shopIdSchema } from '../validators/shopValidators.js';

const router = Router();

router.use(authenticate, authorize(USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN));
router.get('/', asyncHandler(shopController.listShops));
router.post('/', validate(createShopSchema), asyncHandler(shopController.createShop));
router.put('/:id', validate(updateShopSchema), asyncHandler(shopController.updateShop));
router.delete('/:id', validate(shopIdSchema), asyncHandler(shopController.deleteShop));

export default router;
