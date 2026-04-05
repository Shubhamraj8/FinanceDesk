const { ZodError } = require('zod');
const jwt = require('jsonwebtoken');
const { Prisma } = require('@prisma/client');
const { ApiError } = require('../utils/ApiError');
const { logger } = require('../config/logger');
const { env } = require('../config/env');

/**
 * @param {import('zod').ZodError} err
 */
function zodToErrors(err) {
  return err.errors.map((e) => ({
    path: e.path.length ? e.path.join('.') : 'root',
    message: e.message,
  }));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: zodToErrors(err),
    });
  }

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors?.length ? err.errors : [],
    });
  }

  if (err instanceof jwt.JsonWebTokenError || err instanceof jwt.TokenExpiredError) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
      errors: [],
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        success: false,
        message: 'A record with this unique field already exists',
        errors: [],
      });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Record not found',
        errors: [],
      });
    }
  }

  logger.error(err);
  const message =
    env.NODE_ENV === 'production' ? 'Internal server error' : err.message || 'Internal server error';
  return res.status(500).json({
    success: false,
    message,
    errors: [],
  });
}

module.exports = { errorHandler };
