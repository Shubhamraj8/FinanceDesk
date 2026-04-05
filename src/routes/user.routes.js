const express = require('express');
const userController = require('../controllers/user.controller');
const { validate } = require('../middlewares/validate');
const {
  createUserBodySchema,
  updateUserBodySchema,
  userIdParamsSchema,
  patchStatusBodySchema,
  patchRoleBodySchema,
} = require('../validators/user.validators');
const { authenticateJWT } = require('../middlewares/authenticateJWT');
const { requireActiveUser } = require('../middlewares/requireActiveUser');
const { authorizeRoles } = require('../middlewares/authorizeRoles');
const { UserRole } = require('@prisma/client');

const router = express.Router();

const adminChain = [authenticateJWT, requireActiveUser, authorizeRoles(UserRole.ADMIN)];

router.post('/', ...adminChain, validate(createUserBodySchema, 'body'), userController.create);
router.get('/', ...adminChain, userController.list);
router.get('/:id', ...adminChain, validate(userIdParamsSchema, 'params'), userController.getById);
router.patch(
  '/:id',
  ...adminChain,
  validate(userIdParamsSchema, 'params'),
  validate(updateUserBodySchema, 'body'),
  userController.update,
);
router.delete('/:id', ...adminChain, validate(userIdParamsSchema, 'params'), userController.remove);
router.patch(
  '/:id/status',
  ...adminChain,
  validate(userIdParamsSchema, 'params'),
  validate(patchStatusBodySchema, 'body'),
  userController.patchStatus,
);
router.patch(
  '/:id/role',
  ...adminChain,
  validate(userIdParamsSchema, 'params'),
  validate(patchRoleBodySchema, 'body'),
  userController.patchRole,
);

module.exports = router;
