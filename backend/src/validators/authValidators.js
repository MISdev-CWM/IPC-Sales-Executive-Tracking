import { z } from 'zod';
import { emailSchema, employeeIdSchema, mobileNumberSchema, passwordSchema, userRoleSchema } from './common.js';

const registrationFields = {
  fullName: z.string().trim().min(2).max(100),
  employeeId: employeeIdSchema,
  email: emailSchema,
  mobileNumber: mobileNumberSchema,
  password: passwordSchema,
};

export const registerSchema = z.object({
  body: z.object({ ...registrationFields, role: userRoleSchema }).strict(),
}).strict();

export const initialSuperAdminSchema = z.object({
  body: z.object(registrationFields).strict(),
}).strict();

export const loginSchema = z.object({
  body: z.object({
    identifier: z.string().trim().min(1).max(254),
    password: z.string().min(1).max(128),
  }).strict(),
}).strict();

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
  }).strict(),
}).strict();

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().regex(/^\d{10}$/),
    password: passwordSchema,
  }).strict(),
}).strict();

export const refreshSchema = z.object({
  body: z.object({ refreshToken: z.string().min(1) }).strict(),
}).strict();

export const logoutSchema = z.object({
  body: z.object({ refreshToken: z.string().min(1).optional() }).strict(),
}).strict();