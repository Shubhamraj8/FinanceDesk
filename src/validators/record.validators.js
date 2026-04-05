const { z } = require('zod');
const { RecordType } = require('@prisma/client');

const positiveAmount = z
  .union([z.string(), z.number()])
  .transform((v) => String(v))
  .refine((s) => {
    const n = Number(s);
    return Number.isFinite(n) && n > 0;
  }, 'Amount must be a positive number');

const createRecordBodySchema = z.object({
  amount: positiveAmount,
  type: z.nativeEnum(RecordType),
  category: z.string().min(1).max(200),
  date: z.coerce.date(),
  note: z.string().max(2000).optional(),
});

const updateRecordBodySchema = z
  .object({
    amount: positiveAmount.optional(),
    type: z.nativeEnum(RecordType).optional(),
    category: z.string().min(1).max(200).optional(),
    date: z.coerce.date().optional(),
    note: z.string().max(2000).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'At least one field required' });

const recordIdParamsSchema = z.object({
  id: z.string().uuid(),
});

const recordListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    sortBy: z.enum(['date', 'amount', 'category', 'createdAt']).default('date'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    category: z.string().min(1).optional(),
    type: z.nativeEnum(RecordType).optional(),
    minAmount: positiveAmount.optional(),
    maxAmount: positiveAmount.optional(),
    search: z.string().min(1).max(200).optional(),
    q: z.string().min(1).max(200).optional(),
  })
  .transform(({ q, search, ...rest }) => ({
    ...rest,
    search: search ?? q,
  }));

module.exports = {
  createRecordBodySchema,
  updateRecordBodySchema,
  recordIdParamsSchema,
  recordListQuerySchema,
};
