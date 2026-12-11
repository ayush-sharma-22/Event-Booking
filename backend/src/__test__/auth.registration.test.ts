import request from 'supertest';
import { app } from '../app';
import { prisma } from '../db';

beforeEach(async () => { await prisma.user.deleteMany(); });
afterAll(async () => { await prisma.$disconnect(); });

describe('POST /api/auth/register', () => {
  const body = { name: 'Ayush', email: 'a@x.com', password: 'secret123' };

  it('rejects a missing password with 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Ayush', email: 'a@x.com' });
    expect(res.status).toBe(400);
  });

  it('stores the user with a hashed password', async () => {
    const res = await request(app).post('/api/auth/register').send(body);
    expect(res.status).toBe(201);
    expect(res.body.password).toBeUndefined();
    const user = await prisma.user.findUnique({ where: { email: body.email } });
    expect(user).not.toBeNull();
    expect(user!.password).not.toBe(body.password);
  });

  it('rejects a duplicate email with 409', async () => {
    await request(app).post('/api/auth/register').send(body);
    const res = await request(app).post('/api/auth/register').send(body);
    expect(res.status).toBe(409);
  });
});