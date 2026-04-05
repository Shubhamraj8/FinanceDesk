const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

/**
 * @param {{ sub: string }} payload
 */
function signAccessToken(payload) {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
    issuer: 'finance-dashboard-api',
  });
}

/**
 * @param {string} token
 */
function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_SECRET, {
    issuer: 'finance-dashboard-api',
  });
}

module.exports = { signAccessToken, verifyAccessToken };
