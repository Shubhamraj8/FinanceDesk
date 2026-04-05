const express = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const { validate } = require('../middlewares/validate');
const {
  dashboardDateRangeQuerySchema,
  recentQuerySchema,
  dashboardSummaryQuerySchema,
} = require('../validators/dashboard.validators');
const { authenticateJWT } = require('../middlewares/authenticateJWT');
const { requireActiveUser } = require('../middlewares/requireActiveUser');
const { authorizeRoles } = require('../middlewares/authorizeRoles');
const { UserRole } = require('@prisma/client');

const router = express.Router();

const dashboardAccess = [
  authenticateJWT,
  requireActiveUser,
  authorizeRoles(UserRole.VIEWER, UserRole.ANALYST, UserRole.ADMIN),
];

router.get('/summary', ...dashboardAccess, validate(dashboardSummaryQuerySchema, 'query'), dashboardController.summary);
router.get(
  '/category-breakdown',
  ...dashboardAccess,
  validate(dashboardDateRangeQuerySchema, 'query'),
  dashboardController.categoryBreakdown,
);
router.get(
  '/trends/monthly',
  ...dashboardAccess,
  validate(dashboardDateRangeQuerySchema, 'query'),
  dashboardController.trendsMonthly,
);
router.get(
  '/trends/weekly',
  ...dashboardAccess,
  validate(dashboardDateRangeQuerySchema, 'query'),
  dashboardController.trendsWeekly,
);
router.get(
  '/recent',
  ...dashboardAccess,
  validate(dashboardDateRangeQuerySchema.merge(recentQuerySchema), 'query'),
  dashboardController.recent,
);

module.exports = router;
