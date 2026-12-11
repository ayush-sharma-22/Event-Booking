import request from 'supertest';
import { app } from '../app';
import { prisma } from '../db';
import { tokenFor } from './helpers';

const event = {
  code: 'CON-001',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  date: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
  price: 500,
  seatsAvailable: 100,
};

beforeEach(async () => {
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
});
afterAll(async () => { await prisma.$disconnect(); });

describe('POST /api/events', () => {
  it('rejects a request without a token with 401', async () => {
    const res = await request(app).post('/api/events').send(event);
    expect(res.status).toBe(401);
  });

  it('rejects a normal user with 403', async () => {
    const token = await tokenFor('USER');
    const res = await request(app).post('/api/events')
      .set('Authorization', `Bearer ${token}`).send(event);
    expect(res.status).toBe(403);
  });

  it('lets an admin create an event', async () => {
    const token = await tokenFor('ADMIN');
    const res = await request(app).post('/api/events')
      .set('Authorization', `Bearer ${token}`).send(event);
    expect(res.status).toBe(201);
    expect(res.body.code).toBe('CON-001');
  });

  it('rejects a duplicate event code with 409', async () => {
    const token = await tokenFor('ADMIN');
    await request(app).post('/api/events')
      .set('Authorization', `Bearer ${token}`).send(event);
    const res = await request(app).post('/api/events')
      .set('Authorization', `Bearer ${token}`).send(event);
    expect(res.status).toBe(409);
  });

  it('rejects a missing name with 400', async () => {
    const token = await tokenFor('ADMIN');
    const { name, ...incomplete } = event;
    const res = await request(app).post('/api/events')
      .set('Authorization', `Bearer ${token}`).send(incomplete);
    expect(res.status).toBe(400);
  });
});