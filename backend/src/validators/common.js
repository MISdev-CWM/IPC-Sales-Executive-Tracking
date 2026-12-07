import { z } from 'zod';

export const employeeIdSchema = z.string().trim().min(2).max(30).regex(/^[a-zA-Z0-9_-]+$/);
export const mobileNumberSchema = z.string().trim().regex(/^\+?[0-9]{7,15}$/);
export const emailSchema = z.preprocess(
  (value) => value === '' ? undefined : value,
  z.string().trim().email().max(254).optional(),
);
export const passwordSchema = z.string().min(10).max(128);
export const userRoleSchema = z.enum(['super_admin', 'admin', 'sales_executive']);