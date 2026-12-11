import request from 'supertest';
import { app } from '../app';
import { prisma } from '../db';

const user = { name: 'Ayush', email: 'a@x.com', password: 'secret123' };

beforeEach(async () => {
  await prisma.user.deleteMany();
  await request(app).post('/api/auth/register').send(user);
});
afterAll(async () => { await prisma.$disconnect(); });

describe('POST /api/auth/login', () => {
  it('returns a token for valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: user.password });
    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
  });

  it('rejects a wrong password with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('rejects an unknown email with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@x.com', password: 'secret123' });
    expect(res.status).toBe(401);
  });
});