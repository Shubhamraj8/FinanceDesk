const { Prisma } = require('@prisma/client');
const { prisma } = require('../utils/prisma');
const { ApiError } = require('../utils/ApiError');

/** @param {Record<string, unknown>} query */
function buildWhere(query) {
  const where = {
    deletedAt: null,
  };

  if (query.startDate || query.endDate) {
    where.date = {};
    if (query.startDate) where.date.gte = query.startDate;
    if (query.endDate) where.date.lte = query.endDate;
  }
  if (query.category) {
    where.category = query.category;
  }
  if (query.type) {
    where.type = query.type;
  }
  if (query.minAmount !== undefined || query.maxAmount !== undefined) {
    where.amount = {};
    if (query.minAmount !== undefined) {
      where.amount.gte = new Prisma.Decimal(query.minAmount);
    }
    if (query.maxAmount !== undefined) {
      where.amount.lte = new Prisma.Decimal(query.maxAmount);
    }
  }
  if (query.search) {
    where.OR = [
      { note: { contains: query.search, mode: 'insensitive' } },
      { category: { contains: query.search, mode: 'insensitive' } },
    ];
  }
  return where;
}

/**
 * @param {import('zod').infer<typeof import('../validators/record.validators').createRecordBodySchema>} data
 * @param {string} createdByUserId
 */
async function createRecord(data, createdByUserId) {
  const record = await prisma.financialRecord.create({
    data: {
      amount: new Prisma.Decimal(data.amount),
      type: data.type,
      category: data.category,
      date: data.date,
      note: data.note,
      createdByUserId,
    },
    include: {
      createdBy: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  });
  return serializeRecord(record);
}

/**
 * @param {import('zod').infer<typeof import('../validators/record.validators').recordListQuerySchema>} query
 */
async function listRecords(query) {
  const where = buildWhere(query);
  const skip = (query.page - 1) * query.limit;
  const orderBy = { [query.sortBy]: query.sortOrder };

  const [items, total] = await Promise.all([
    prisma.financialRecord.findMany({
      where,
      orderBy,
      skip,
      take: query.limit,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    }),
    prisma.financialRecord.count({ where }),
  ]);

  return {
    data: items.map(serializeRecord),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

async function getRecordById(id) {
  const record = await prisma.financialRecord.findFirst({
    where: { id, deletedAt: null },
    include: {
      createdBy: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  });
  if (!record) {
    throw new ApiError(404, 'Record not found');
  }
  return serializeRecord(record);
}

/**
 * @param {string} id
 * @param {import('zod').infer<typeof import('../validators/record.validators').updateRecordBodySchema>} data
 */
async function updateRecord(id, data) {
  await getRecordById(id);
  const updateData = {};
  if (data.amount !== undefined) updateData.amount = new Prisma.Decimal(data.amount);
  if (data.type !== undefined) updateData.type = data.type;
  if (data.category !== undefined) updateData.category = data.category;
  if (data.date !== undefined) updateData.date = data.date;
  if (data.note !== undefined) updateData.note = data.note;

  const record = await prisma.financialRecord.update({
    where: { id },
    data: updateData,
    include: {
      createdBy: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  });
  return serializeRecord(record);
}

async function softDeleteRecord(id) {
  await getRecordById(id);
  const record = await prisma.financialRecord.update({
    where: { id },
    data: { deletedAt: new Date() },
    include: {
      createdBy: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  });
  return serializeRecord(record);
}

/**
 * @param {import('zod').infer<typeof import('../validators/record.validators').recordListQuerySchema>} query
 */
async function listRecordsForExport(query) {
  const where = buildWhere(query);
  const orderBy = { [query.sortBy]: query.sortOrder };
  const records = await prisma.financialRecord.findMany({
    where,
    orderBy,
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
    },
  });
  return records.map(serializeRecord);
}

function serializeRecord(record) {
  const { amount, ...rest } = record;
  return {
    ...rest,
    amount: amount.toString(),
  };
}

module.exports = {
  createRecord,
  listRecords,
  getRecordById,
  updateRecord,
  softDeleteRecord,
  listRecordsForExport,
  buildWhere,
};
