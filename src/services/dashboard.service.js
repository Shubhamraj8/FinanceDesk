const { Prisma } = require('@prisma/client');
const { RecordType } = require('@prisma/client');
const { prisma } = require('../utils/prisma');
const { buildWhere } = require('./record.service');

/**
 * @param {{ startDate?: Date, endDate?: Date }} range
 */
function dateRangeWhere(range) {
  const query = {
    startDate: range.startDate,
    endDate: range.endDate,
    page: 1,
    limit: 20,
    sortBy: 'date',
    sortOrder: 'desc',
  };
  return buildWhere(query);
}

/**
 * @param {{ startDate?: Date, endDate?: Date }} range
 */
async function getSummary(range) {
  const base = dateRangeWhere(range);

  const [incomeAgg, expenseAgg] = await Promise.all([
    prisma.financialRecord.aggregate({
      where: { ...base, type: RecordType.INCOME },
      _sum: { amount: true },
    }),
    prisma.financialRecord.aggregate({
      where: { ...base, type: RecordType.EXPENSE },
      _sum: { amount: true },
    }),
  ]);

  const totalIncome = incomeAgg._sum.amount?.toString() ?? '0';
  const totalExpenses = expenseAgg._sum.amount?.toString() ?? '0';
  const net = new Prisma.Decimal(totalIncome).minus(new Prisma.Decimal(totalExpenses));

  return {
    totalIncome,
    totalExpenses,
    netBalance: net.toString(),
  };
}

/**
 * @param {{ startDate?: Date, endDate?: Date }} range
 */
async function getCategoryBreakdown(range) {
  const base = dateRangeWhere(range);
  const grouped = await prisma.financialRecord.groupBy({
    by: ['category', 'type'],
    where: base,
    _sum: { amount: true },
  });

  const categoryWiseTotals = {};
  for (const row of grouped) {
    if (!categoryWiseTotals[row.category]) {
      categoryWiseTotals[row.category] = { income: '0', expense: '0' };
    }
    const sum = row._sum.amount?.toString() ?? '0';
    if (row.type === RecordType.INCOME) {
      categoryWiseTotals[row.category].income = sum;
    } else {
      categoryWiseTotals[row.category].expense = sum;
    }
  }

  return { categoryWiseTotals };
}

/**
 * @param {{ startDate?: Date, endDate?: Date }} range
 * @param {'month'|'week'} unit
 */
async function getTrends(range, unit) {
  const base = dateRangeWhere(range);
  const truncLiteral = unit === 'month' ? Prisma.raw("'month'") : Prisma.raw("'week'");

  const conditions = [Prisma.sql`"deletedAt" IS NULL`];
  if (base.date?.gte) {
    conditions.push(Prisma.sql`"date" >= ${base.date.gte}`);
  }
  if (base.date?.lte) {
    conditions.push(Prisma.sql`"date" <= ${base.date.lte}`);
  }
  const whereClause = Prisma.join(conditions, Prisma.sql` AND `);

  const rows = await prisma.$queryRaw`
    SELECT
      date_trunc(${truncLiteral}, "date" AT TIME ZONE 'UTC') AS "periodStart",
      "type"::text AS "type",
      SUM("amount")::text AS "total"
    FROM "FinancialRecord"
    WHERE ${whereClause}
    GROUP BY date_trunc(${truncLiteral}, "date" AT TIME ZONE 'UTC'), "type"
    ORDER BY 1 ASC
  `;

  return { trends: rows };
}

/**
 * @param {number} limit
 * @param {{ startDate?: Date, endDate?: Date }} range
 */
async function getRecent(limit, range) {
  const where = dateRangeWhere(range);
  const records = await prisma.financialRecord.findMany({
    where,
    orderBy: { date: 'desc' },
    take: limit,
    include: {
      createdBy: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  });

  return {
    recentTransactions: records.map((r) => ({
      ...r,
      amount: r.amount.toString(),
    })),
  };
}

/**
 * Full dashboard payload for GET /api/dashboard/summary (matches assignment aggregation checklist).
 * @param {{ startDate?: Date, endDate?: Date }} range
 * @param {number} recentLimit
 */
async function getFullSummary(range, recentLimit) {
  const [totals, category, recent, monthly, weekly] = await Promise.all([
    getSummary(range),
    getCategoryBreakdown(range),
    getRecent(recentLimit, range),
    getTrends(range, 'month'),
    getTrends(range, 'week'),
  ]);

  return {
    totalIncome: totals.totalIncome,
    totalExpenses: totals.totalExpenses,
    netBalance: totals.netBalance,
    categoryWiseTotals: category.categoryWiseTotals,
    recentTransactions: recent.recentTransactions,
    monthlyTrends: monthly.trends,
    weeklyTrends: weekly.trends,
  };
}

module.exports = {
  getSummary,
  getCategoryBreakdown,
  getTrends,
  getRecent,
  getFullSummary,
};
