import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import { USER_ROLES } from '../models/User.js';
import { listUsersSchema, updateStatusSchema, updateUserSchema, userIdSchema } from '../validators/userValidators.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticate);

router.get('/profile', asyncHandler(userController.getProfile));
router.get('/', authorize(USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN), validate(listUsersSchema), asyncHandler(userController.listUsers));
router.get('/:id', validate(userIdSchema), asyncHandler(userController.getUser));
router.put('/:id', validate(updateUserSchema), asyncHandler(userController.updateUser));
router.patch('/:id/status', authorize(USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN), validate(updateStatusSchema), asyncHandler(userController.updateStatus));
router.delete('/:id', authorize(USER_ROLES.SUPER_ADMIN), validate(userIdSchema), asyncHandler(userController.deleteUser));

export default router;