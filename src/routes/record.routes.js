const express = require('express');
const recordController = require('../controllers/record.controller');
const { validate } = require('../middlewares/validate');
const {
  createRecordBodySchema,
  updateRecordBodySchema,
  recordIdParamsSchema,
  recordListQuerySchema,
} = require('../validators/record.validators');
const { authenticateJWT } = require('../middlewares/authenticateJWT');
const { requireActiveUser } = require('../middlewares/requireActiveUser');
const { authorizeRoles } = require('../middlewares/authorizeRoles');
const { UserRole } = require('@prisma/client');

const router = express.Router();

const authActive = [authenticateJWT, requireActiveUser];
const adminOnly = [...authActive, authorizeRoles(UserRole.ADMIN)];
const analystOrAdmin = [...authActive, authorizeRoles(UserRole.ADMIN, UserRole.ANALYST)];

router.get('/export', ...analystOrAdmin, validate(recordListQuerySchema, 'query'), recordController.exportCsv);

router.post('/', ...adminOnly, validate(createRecordBodySchema, 'body'), recordController.create);
router.get('/', ...analystOrAdmin, validate(recordListQuerySchema, 'query'), recordController.list);
router.get('/:id', ...analystOrAdmin, validate(recordIdParamsSchema, 'params'), recordController.getById);
router.patch(
  '/:id',
  ...adminOnly,
  validate(recordIdParamsSchema, 'params'),
  validate(updateRecordBodySchema, 'body'),
  recordController.update,
);
router.delete('/:id', ...adminOnly, validate(recordIdParamsSchema, 'params'), recordController.remove);

module.exports = router;
