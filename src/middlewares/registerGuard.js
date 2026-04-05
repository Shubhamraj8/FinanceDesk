const { UserRole } = require('@prisma/client');
const { env } = require('../config/env');
const { authenticateJWT } = require('./authenticateJWT');
const { requireActiveUser } = require('./requireActiveUser');
const { authorizeRoles } = require('./authorizeRoles');

/**
 * For POST /register: when AUTH_REGISTER_MODE is admin, require ADMIN JWT; otherwise continue.
 */
function registerGuard(req, res, next) {
  if (env.AUTH_REGISTER_MODE !== 'admin') {
    return next();
  }
  return authenticateJWT(req, res, (err) => {
    if (err) return next(err);
    return requireActiveUser(req, res, (err2) => {
      if (err2) return next(err2);
      return authorizeRoles(UserRole.ADMIN)(req, res, next);
    });
  });
}

module.exports = { registerGuard };
