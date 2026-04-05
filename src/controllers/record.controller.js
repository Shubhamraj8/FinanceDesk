const { asyncHandler } = require('../utils/asyncHandler');
const recordService = require('../services/record.service');

const create = asyncHandler(async (req, res) => {
  const record = await recordService.createRecord(req.body, req.user.id);
  res.status(201).json({ success: true, data: { record } });
});

const list = asyncHandler(async (req, res) => {
  const result = await recordService.listRecords(req.query);
  res.json({ success: true, data: result });
});

const getById = asyncHandler(async (req, res) => {
  const record = await recordService.getRecordById(req.params.id);
  res.json({ success: true, data: { record } });
});

const update = asyncHandler(async (req, res) => {
  const record = await recordService.updateRecord(req.params.id, req.body);
  res.json({ success: true, data: { record } });
});

const remove = asyncHandler(async (req, res) => {
  const record = await recordService.softDeleteRecord(req.params.id);
  res.json({ success: true, data: { record } });
});

const exportCsv = asyncHandler(async (req, res) => {
  const records = await recordService.listRecordsForExport(req.query);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="financial-records.csv"');
  const headers = ['id', 'amount', 'type', 'category', 'date', 'note', 'createdByEmail', 'createdAt'];
  const lines = [headers.join(',')];
  for (const r of records) {
    const row = [
      r.id,
      r.amount,
      r.type,
      escapeCsv(r.category),
      r.date.toISOString(),
      r.note != null ? escapeCsv(r.note) : '',
      escapeCsv(r.createdBy.email),
      r.createdAt.toISOString(),
    ];
    lines.push(row.join(','));
  }
  res.send(lines.join('\n'));
});

function escapeCsv(value) {
  const s = String(value);
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

module.exports = { create, list, getById, update, remove, exportCsv };
