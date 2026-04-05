const { UserStatus, Prisma } = require('@prisma/client');
const { prisma } = require('../utils/prisma');
const { ApiError } = require('../utils/ApiError');
const { hashPassword } = require('../utils/password');
const { toPublicUser } = require('./auth.service');

async function createUser(data) {
  const email = data.email.toLowerCase();
  const passwordHash = await hashPassword(data.password);
  const user = await prisma.user.create({
    data: {
      name: data.name,
      email,
      passwordHash,
      role: data.role,
      status: data.status ?? UserStatus.ACTIVE,
    },
  });
  return toPublicUser(user);
}

async function listUsers() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return users.map((u) => toPublicUser(u));
}

async function getUserById(id) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return toPublicUser(user);
}

async function updateUser(id, data) {
  await getUserById(id);
  const updateData = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.email !== undefined) updateData.email = data.email.toLowerCase();
  if (data.password !== undefined) {
    updateData.passwordHash = await hashPassword(data.password);
  }
  if (Object.keys(updateData).length === 0) {
    return getUserById(id);
  }
  const user = await prisma.user.update({
    where: { id },
    data: updateData,
  });
  return toPublicUser(user);
}

async function deleteUser(id) {
  await getUserById(id);
  try {
    await prisma.user.delete({ where: { id } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && (e.code === 'P2003' || e.code === 'P2014')) {
      throw new ApiError(409, 'Cannot delete user with existing financial records');
    }
    throw e;
  }
}

async function patchUserStatus(id, status) {
  await getUserById(id);
  const user = await prisma.user.update({
    where: { id },
    data: { status },
  });
  return toPublicUser(user);
}

async function patchUserRole(id, role) {
  await getUserById(id);
  const user = await prisma.user.update({
    where: { id },
    data: { role },
  });
  return toPublicUser(user);
}

module.exports = {
  createUser,
  listUsers,
  getUserById,
  updateUser,
  deleteUser,
  patchUserStatus,
  patchUserRole,
};
