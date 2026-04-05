const { UserStatus, UserRole } = require('@prisma/client');
const { prisma } = require('../utils/prisma');
const { ApiError } = require('../utils/ApiError');
const { comparePassword, hashPassword } = require('../utils/password');
const { signAccessToken } = require('../utils/jwt');
const { env } = require('../config/env');

function toPublicUser(user) {
  const { passwordHash, ...rest } = user;
  return rest;
}

async function login(email, password) {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }
  const ok = await comparePassword(password, user.passwordHash);
  if (!ok) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (user.status !== UserStatus.ACTIVE) {
    throw new ApiError(403, 'Account is inactive');
  }
  const token = signAccessToken({ sub: user.id });
  return {
    token,
    user: toPublicUser(user),
  };
}

/**
 * @param {{ name: string, email: string, password: string, role?: import('@prisma/client').UserRole }} input
 * @param {{ actorRole?: import('@prisma/client').UserRole } | undefined} context
 */
async function register(input, context = {}) {
  const mode = env.AUTH_REGISTER_MODE;
  if (mode === 'off') {
    throw new ApiError(404, 'Registration is disabled');
  }

  const email = input.email.toLowerCase();
  let role = input.role ?? UserRole.VIEWER;
  let status = UserStatus.ACTIVE;

  if (mode === 'admin') {
    if (context.actorRole !== UserRole.ADMIN) {
      throw new ApiError(403, 'Only administrators can register users');
    }
    if (!input.role) {
      throw new ApiError(400, 'Role is required');
    }
    role = input.role;
  }

  if (mode === 'public') {
    if (env.NODE_ENV === 'production') {
      throw new ApiError(403, 'Public registration is disabled in production');
    }
    role = UserRole.VIEWER;
  }

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email,
      passwordHash,
      role,
      status,
    },
  });

  return toPublicUser(user);
}

module.exports = { login, register, toPublicUser };
