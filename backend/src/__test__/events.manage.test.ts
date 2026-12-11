import request from 'supertest';
import { app } from '../app';
import { prisma } from '../db';
import { tokenFor } from './helpers';

const future = () => new Date(Date.now() + 7 * 24 * 3600 * 1000);
let eventId: number;

beforeEach(async () => {
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
  const e = await prisma.event.create({
    data: { code: 'E1', name: 'Rock Night', venue: 'City Arena', category: 'concert', date: future(), price: 500, seatsAvailable: 10 },
  });
  await prisma.event.create({
    data: { code: 'E2', name: 'Tech Summit', venue: 'Expo Hall', category: 'conference', date: future(), price: 1500, seatsAvailable: 50 },
  });
  eventId = e.id;
});
afterAll(async () => { await prisma.$disconnect(); });

describe('PUT /api/events/:id', () => {
  it('rejects a normal user with 403', async () => {
    const token = await tokenFor('USER');
    const res = await request(app).put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${token}`).send({ name: 'New' });
    expect(res.status).toBe(403);
  });

  it('lets an admin update event details', async () => {
    const token = await tokenFor('ADMIN');
    const res = await request(app).put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${token}`).send({ name: 'Rock Night 2', price: 600 });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Rock Night 2');
    expect(res.body.price).toBe(600);
  });

  it('allows keeping the same code on the same event', async () => {
    const token = await tokenFor('ADMIN');
    const res = await request(app).put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${token}`).send({ code: 'E1', venue: 'New Venue' });
    expect(res.status).toBe(200);
  });

  it('rejects a code used by another event with 409', async () => {
    const token = await tokenFor('ADMIN');
    const res = await request(app).put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${token}`).send({ code: 'E2' });
    expect(res.status).toBe(409);
  });

  it('returns 404 for an unknown event', async () => {
    const token = await tokenFor('ADMIN');
    const res = await request(app).put('/api/events/999999')
      .set('Authorization', `Bearer ${token}`).send({ name: 'X' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/events/:id', () => {
  it('rejects a normal user with 403', async () => {
    const token = await tokenFor('USER');
    const res = await request(app).delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('lets an admin delete an event', async () => {
    const token = await tokenFor('ADMIN');
    const res = await request(app).delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(204);
    expect(await prisma.event.findUnique({ where: { id: eventId } })).toBeNull();
  });

  it('returns 404 for an unknown event', async () => {
    const token = await tokenFor('ADMIN');
    const res = await request(app).delete('/api/events/999999')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});