const { z } = require('zod');
const { UserRole, UserStatus } = require('@prisma/client');

const createUserBodySchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  role: z.nativeEnum(UserRole),
  status: z.nativeEnum(UserStatus).optional(),
});

const updateUserBodySchema = z
  .object({
    name: z.string().min(1).max(200).optional(),
    email: z.string().email().optional(),
    password: z.string().min(8).max(128).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'At least one field required' });

const userIdParamsSchema = z.object({
  id: z.string().uuid(),
});

const patchStatusBodySchema = z.object({
  status: z.nativeEnum(UserStatus),
});

const patchRoleBodySchema = z.object({
  role: z.nativeEnum(UserRole),
});

module.exports = {
  createUserBodySchema,
  updateUserBodySchema,
  userIdParamsSchema,
  patchStatusBodySchema,
  patchRoleBodySchema,
};
