const { asyncHandler } = require('../utils/asyncHandler');
const authService = require('../services/auth.service');

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body.email, req.body.password);
  res.json({ success: true, data: result });
});

const register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body, { actorRole: req.user?.role });
  res.status(201).json({ success: true, data: { user } });
});

module.exports = { login, register };
