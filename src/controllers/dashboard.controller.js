const { asyncHandler } = require('../utils/asyncHandler');
const dashboardService = require('../services/dashboard.service');

const rangeFromQuery = (q) => ({
  startDate: q.startDate,
  endDate: q.endDate,
});

const summary = asyncHandler(async (req, res) => {
  const range = rangeFromQuery(req.query);
  const data = await dashboardService.getFullSummary(range, req.query.recentLimit);
  res.json({ success: true, data });
});

const categoryBreakdown = asyncHandler(async (req, res) => {
  const range = rangeFromQuery(req.query);
  const data = await dashboardService.getCategoryBreakdown(range);
  res.json({ success: true, data });
});

const trendsMonthly = asyncHandler(async (req, res) => {
  const range = rangeFromQuery(req.query);
  const { trends } = await dashboardService.getTrends(range, 'month');
  res.json({ success: true, data: { trends } });
});

const trendsWeekly = asyncHandler(async (req, res) => {
  const range = rangeFromQuery(req.query);
  const { trends } = await dashboardService.getTrends(range, 'week');
  res.json({ success: true, data: { trends } });
});

const recent = asyncHandler(async (req, res) => {
  const range = rangeFromQuery(req.query);
  const data = await dashboardService.getRecent(req.query.limit, range);
  res.json({ success: true, data });
});

module.exports = { summary, categoryBreakdown, trendsMonthly, trendsWeekly, recent };
