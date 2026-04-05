const { asyncHandler } = require('../utils/asyncHandler');
const userService = require('../services/user.service');

const create = asyncHandler(async (req, res) => {
  const user = await userService.createUser(req.body);
  res.status(201).json({ success: true, data: { user } });
});

const list = asyncHandler(async (req, res) => {
  const users = await userService.listUsers();
  res.json({ success: true, data: { users } });
});

const getById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  res.json({ success: true, data: { user } });
});

const update = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body);
  res.json({ success: true, data: { user } });
});

const remove = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id);
  res.status(204).send();
});

const patchStatus = asyncHandler(async (req, res) => {
  const user = await userService.patchUserStatus(req.params.id, req.body.status);
  res.json({ success: true, data: { user } });
});

const patchRole = asyncHandler(async (req, res) => {
  const user = await userService.patchUserRole(req.params.id, req.body.role);
  res.json({ success: true, data: { user } });
});

module.exports = { create, list, getById, update, remove, patchStatus, patchRole };
