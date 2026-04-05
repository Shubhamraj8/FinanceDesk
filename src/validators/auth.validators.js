const { z } = require('zod');
const { UserRole } = require('@prisma/client');

const loginBodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerBodySchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  role: z.nativeEnum(UserRole).optional(),
});

module.exports = { loginBodySchema, registerBodySchema };
