class ApiError extends Error {
  /**
   * @param {number} statusCode
   * @param {string} message
   * @param {{ path: string, message: string }[]} [errors]
   */
  constructor(statusCode, message, errors = []) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

module.exports = { ApiError };
