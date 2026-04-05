const { ZodError } = require('zod');
const { asyncHandler } = require('../utils/asyncHandler');

/**
 * @param {import('zod').ZodSchema} schema
 * @param {'body'|'query'|'params'} source
 */
function validate(schema, source) {
  return asyncHandler(async (req, res, next) => {
    try {
      const parsed = schema.parse(req[source]);
      req[source] = parsed;
      next();
    } catch (e) {
      if (e instanceof ZodError) {
        return next(e);
      }
      next(e);
    }
  });
}

module.exports = { validate };
