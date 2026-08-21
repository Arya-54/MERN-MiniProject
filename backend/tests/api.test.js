import request from 'supertest';
import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { Account } from '../src/models/Account.js';
import argon2 from 'argon2';

async function registerAndLogin() {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
  });
  return res.body.data.token;
}

describe('Auth', () => {
  test('registers and returns token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Jane',
      email: 'jane@example.com',
      password: 'password123',
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('jane@example.com');
  });

  test('rejects duplicate email', async () => {
    await registerAndLogin();
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test',
      email: 'test@example.com',
      password: 'password123',
    });
    expect(res.status).toBe(409);
  });

  test('login with valid credentials', async () => {
    await registerAndLogin();
    const res = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'password123',
    });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();
  });

  test('rejects unauthorized access', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('Transactions', () => {
  let token;
  let accountId;

  beforeEach(async () => {
    token = await registerAndLogin();
    const accounts = await request(app).get('/api/accounts').set('Cookie', [`token=${token}`]);
    accountId = accounts.body.data[0]._id;
  });

  test('creates expense and updates balance', async () => {
    const res = await request(app).post('/api/transactions').set('Cookie', [`token=${token}`]).send({
      type: 'expense',
      amount: 50,
      date: new Date().toISOString(),
      accountId,
      description: 'Groceries',
    });
    expect(res.status).toBe(200);
    expect(res.body.data.amount).toBe(50);

    const account = await Account.findById(accountId);
    expect(account.balance).toBe(-50);
  });

  test('creates transfer between accounts', async () => {
    const acc2 = await request(app).post('/api/accounts').set('Cookie', [`token=${token}`]).send({
      name: 'Savings', type: 'bank', balance: 100,
    });
    await request(app).post('/api/transactions').set('Cookie', [`token=${token}`]).send({
      type: 'income', amount: 200, date: new Date().toISOString(), accountId,
    });
    const res = await request(app).post('/api/transactions').set('Cookie', [`token=${token}`]).send({
      type: 'transfer', amount: 75, date: new Date().toISOString(), accountId, toAccountId: acc2.body.data._id,
    });
    expect(res.status).toBe(200);
    const from = await Account.findById(accountId);
    const to = await Account.findById(acc2.body.data._id);
    expect(from.balance).toBe(125);
    expect(to.balance).toBe(175);
  });

  test('blocks access to other users data', async () => {
    const other = await User.create({ name: 'Other', email: 'other@example.com', passwordHash: await argon2.hash('password123') });
    const otherAcc = await Account.create({ userId: other._id, name: 'Other', type: 'cash' });
    const res = await request(app).post('/api/transactions').set('Cookie', [`token=${token}`]).send({
      type: 'expense', amount: 10, date: new Date().toISOString(), accountId: otherAcc._id.toString(),
    });
    expect(res.status).toBe(404);
  });
});

describe('Budgets', () => {
  test('creates budget', async () => {
    const token = await registerAndLogin();
    const res = await request(app).post('/api/budgets').set('Cookie', [`token=${token}`]).send({
      name: 'Food', amount: 500, period: 'monthly',
    });
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Food');
  });
});

describe('Dashboard', () => {
  test('returns dashboard data', async () => {
    const token = await registerAndLogin();
    const res = await request(app).get('/api/dashboard').set('Cookie', [`token=${token}`]);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('totalBalance');
    expect(res.body.data).toHaveProperty('income');
  });
});
