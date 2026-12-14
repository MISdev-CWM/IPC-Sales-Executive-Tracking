import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as authController from '../controllers/authController.js';
import authenticate from '../middleware/authenticate.js';
import validate from '../middleware/validate.js';
import {
  forgotPasswordSchema,
  initialSuperAdminSchema,
  loginSchema,
  logoutSchema,
  refreshSchema,
  registerSchema,
  resetPasswordSchema,
} from '../validators/authValidators.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts; try again later' },
});

router.post('/initial-superadmin', authLimiter, validate(initialSuperAdminSchema), asyncHandler(authController.initialSuperAdmin));
router.post('/register', authenticate, validate(registerSchema), asyncHandler(authController.register));
router.post('/login', authLimiter, validate(loginSchema), asyncHandler(authController.login));
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), asyncHandler(authController.forgotPassword));
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), asyncHandler(authController.resetPassword));
router.post('/refresh-token', authLimiter, validate(refreshSchema), asyncHandler(authController.refreshToken));
router.post('/logout', authenticate, validate(logoutSchema), asyncHandler(authController.logout));

export default router;