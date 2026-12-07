import { z } from 'zod';
import { emailSchema, employeeIdSchema, mobileNumberSchema, passwordSchema, userRoleSchema } from './common.js';

const updateSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  employeeId: employeeIdSchema.optional(),
  email: emailSchema,
  mobileNumber: mobileNumberSchema.optional(),
  password: passwordSchema.optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'At least one field must be provided');

export const userIdSchema = z.object({ params: z.object({ id: z.string().regex(/^[0-9a-fA-F]{24}$/) }) });

export const updateUserSchema = z.object({
  params: z.object({ id: z.string().regex(/^[0-9a-fA-F]{24}$/) }),
  body: updateSchema,
});

export const updateStatusSchema = z.object({
  params: z.object({ id: z.string().regex(/^[0-9a-fA-F]{24}$/) }),
  body: z.object({ status: z.boolean() }).strict(),
});

export const listUsersSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).optional(),
    role: userRoleSchema.optional(),
    status: z.enum(['true', 'false']).optional(),
  }).strict().default({}),
});