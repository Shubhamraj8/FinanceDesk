const request = require('supertest');
const { createApp } = require('../app');
const { prisma } = require('../utils/prisma');

const app = createApp();

describe('Finance Dashboard API (integration)', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('POST /api/auth/login succeeds for admin', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'AdminPass123!',
    });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.role).toBe('ADMIN');
  });

  it('POST /api/auth/login rejects invalid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'wrong-password',
    });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/records creates a record as ADMIN', async () => {
    const login = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'AdminPass123!',
    });
    const token = login.body.data.token;

    const res = await request(app)
      .post('/api/records')
      .set('Authorization', `Bearer ${token}`)
      .send({
        amount: '42.50',
        type: 'INCOME',
        category: 'TestCategory',
        date: new Date('2026-04-01T12:00:00.000Z').toISOString(),
        note: 'integration test',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(Number(res.body.data.record.amount)).toBeCloseTo(42.5);
    expect(res.body.data.record.category).toBe('TestCategory');
  });

  it('GET /api/records is forbidden for VIEWER', async () => {
    const login = await request(app).post('/api/auth/login').send({
      email: 'viewer@example.com',
      password: 'ViewerPass123!',
    });
    const token = login.body.data.token;

    const res = await request(app).get('/api/records').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/dashboard/summary works for VIEWER', async () => {
    const login = await request(app).post('/api/auth/login').send({
      email: 'viewer@example.com',
      password: 'ViewerPass123!',
    });
    const token = login.body.data.token;

    const res = await request(app).get('/api/dashboard/summary').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      totalIncome: expect.any(String),
      totalExpenses: expect.any(String),
      netBalance: expect.any(String),
      categoryWiseTotals: expect.any(Object),
      recentTransactions: expect.any(Array),
      monthlyTrends: expect.any(Array),
      weeklyTrends: expect.any(Array),
    });
  });

  it('INACTIVE user cannot log in', async () => {
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'AdminPass123!',
    });
    const adminToken = adminLogin.body.data.token;

    const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const email = `inactive-${suffix}@example.com`;

    const created = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Inactive Test',
        email,
        password: 'InactivePass123!',
        role: 'VIEWER',
        status: 'INACTIVE',
      });
    expect(created.status).toBe(201);

    const bad = await request(app).post('/api/auth/login').send({
      email,
      password: 'InactivePass123!',
    });
    expect(bad.status).toBe(403);
    expect(bad.body.success).toBe(false);
  });
});
