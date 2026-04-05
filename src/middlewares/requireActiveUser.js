const { UserStatus } = require('@prisma/client');
const { ApiError } = require('../utils/ApiError');
const { asyncHandler } = require('../utils/asyncHandler');

const requireActiveUser = asyncHandler(async (req, res, next) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }
  if (req.user.status !== UserStatus.ACTIVE) {
    throw new ApiError(403, 'Account is inactive');
  }
  next();
});

module.exports = { requireActiveUser };
