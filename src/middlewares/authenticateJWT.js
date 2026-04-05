const { verifyAccessToken } = require('../utils/jwt');
const { prisma } = require('../utils/prisma');
const { ApiError } = require('../utils/ApiError');
const { asyncHandler } = require('../utils/asyncHandler');

/**
 * Verifies JWT and loads current user from DB (role/status always fresh).
 */
const authenticateJWT = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required');
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    throw new ApiError(401, 'Authentication required');
  }

  /** @type {{ sub: string }} */
  const decoded = verifyAccessToken(token);
  const userId = decoded.sub;
  if (!userId) {
    throw new ApiError(401, 'Invalid token');
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true, status: true, createdAt: true, updatedAt: true },
  });

  if (!user) {
    throw new ApiError(401, 'User not found');
  }

  req.user = user;
  next();
});

module.exports = { authenticateJWT };
