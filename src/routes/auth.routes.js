const express = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/auth.controller');
const { validate } = require('../middlewares/validate');
const { loginBodySchema, registerBodySchema } = require('../validators/auth.validators');
const { registerGuard } = require('../middlewares/registerGuard');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/login', loginLimiter, validate(loginBodySchema, 'body'), authController.login);

router.post('/register', registerGuard, validate(registerBodySchema, 'body'), authController.register);

module.exports = router;
