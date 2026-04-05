const { z } = require('zod');

const dashboardDateRangeQuerySchema = z.object({
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});

const recentQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

const dashboardSummaryQuerySchema = dashboardDateRangeQuerySchema.extend({
  recentLimit: z.coerce.number().int().min(1).max(100).default(10),
});

module.exports = {
  dashboardDateRangeQuerySchema,
  recentQuerySchema,
  dashboardSummaryQuerySchema,
};
