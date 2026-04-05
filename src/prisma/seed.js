/* eslint-disable no-console */
const { PrismaClient, UserRole, UserStatus, RecordType } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

const SALT_ROUNDS = 10;

async function main() {
  await prisma.financialRecord.deleteMany();
  await prisma.user.deleteMany();

  const adminPass = await bcrypt.hash('AdminPass123!', SALT_ROUNDS);
  const analystPass = await bcrypt.hash('AnalystPass123!', SALT_ROUNDS);
  const viewerPass = await bcrypt.hash('ViewerPass123!', SALT_ROUNDS);

  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@example.com',
      passwordHash: adminPass,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
    },
  });

  const analyst = await prisma.user.create({
    data: {
      name: 'Analyst User',
      email: 'analyst@example.com',
      passwordHash: analystPass,
      role: UserRole.ANALYST,
      status: UserStatus.ACTIVE,
    },
  });

  const viewer = await prisma.user.create({
    data: {
      name: 'Viewer User',
      email: 'viewer@example.com',
      passwordHash: viewerPass,
      role: UserRole.VIEWER,
      status: UserStatus.ACTIVE,
    },
  });

  const baseRecords = [
    { amount: '5000.00', type: RecordType.INCOME, category: 'Salary', date: new Date('2026-01-01T10:00:00.000Z'), note: 'January salary' },
    { amount: '120.50', type: RecordType.EXPENSE, category: 'Food', date: new Date('2026-01-03T12:00:00.000Z'), note: 'Groceries' },
    { amount: '45.00', type: RecordType.EXPENSE, category: 'Transport', date: new Date('2026-01-05T08:00:00.000Z') },
    { amount: '800.00', type: RecordType.INCOME, category: 'Freelance', date: new Date('2026-01-10T15:00:00.000Z'), note: 'Side project' },
    { amount: '200.00', type: RecordType.EXPENSE, category: 'Utilities', date: new Date('2026-01-12T09:00:00.000Z') },
    { amount: '5000.00', type: RecordType.INCOME, category: 'Salary', date: new Date('2026-02-01T10:00:00.000Z') },
    { amount: '300.00', type: RecordType.EXPENSE, category: 'Food', date: new Date('2026-02-04T18:00:00.000Z'), note: 'Dining out' },
    { amount: '1500.00', type: RecordType.INCOME, category: 'Bonus', date: new Date('2026-02-14T12:00:00.000Z') },
    { amount: '99.99', type: RecordType.EXPENSE, category: 'Shopping', date: new Date('2026-02-20T14:00:00.000Z') },
    { amount: '250.00', type: RecordType.EXPENSE, category: 'Transport', date: new Date('2026-03-01T11:00:00.000Z'), note: 'Fuel' },
    { amount: '4800.00', type: RecordType.INCOME, category: 'Salary', date: new Date('2026-03-01T10:00:00.000Z') },
    { amount: '1200.00', type: RecordType.EXPENSE, category: 'Rent', date: new Date('2026-03-02T00:00:00.000Z') },
  ];

  for (const r of baseRecords) {
    await prisma.financialRecord.create({
      data: {
        ...r,
        createdByUserId: admin.id,
      },
    });
  }

  await prisma.financialRecord.create({
    data: {
      amount: '75.25',
      type: RecordType.EXPENSE,
      category: 'Food',
      date: new Date('2026-03-10T12:00:00.000Z'),
      note: 'Team lunch',
      createdByUserId: analyst.id,
    },
  });

  console.log('Seed complete:', { admin: admin.email, analyst: analyst.email, viewer: viewer.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
