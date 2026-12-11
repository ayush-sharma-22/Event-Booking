import request from 'supertest';
import { app } from '../app';
import { prisma } from '../db';
import { tokenFor } from './helpers';

const DAY = 24 * 3600 * 1000;
let eventId: number;
let pastEventId: number;
let soldOutId: number;

beforeEach(async () => {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
  const base = { name: 'Rock Night', venue: 'City Arena', category: 'concert', price: 500 };
  eventId = (await prisma.event.create({
    data: { ...base, code: 'B1', date: new Date(Date.now() + 7 * DAY), seatsAvailable: 10 },
  })).id;
  pastEventId = (await prisma.event.create({
    data: { ...base, code: 'B2', date: new Date(Date.now() - DAY), seatsAvailable: 10 },
  })).id;
  soldOutId = (await prisma.event.create({
    data: { ...base, code: 'B3', date: new Date(Date.now() + 7 * DAY), seatsAvailable: 0 },
  })).id;
});
afterAll(async () => { await prisma.$disconnect(); });

const book = (token: string, id: number, body: object) =>
  request(app).post(`/api/events/${id}/book`)
    .set('Authorization', `Bearer ${token}`).send(body);

const seats = async (id: number) =>
  (await prisma.event.findUnique({ where: { id } }))!.seatsAvailable;

describe('POST /api/events/:id/book', () => {
  it('rejects a request without a token with 401', async () => {
    const res = await request(app).post(`/api/events/${eventId}/book`).send({ tickets: 1 });
    expect(res.status).toBe(401);
  });

  it('books tickets and decreases seats available', async () => {
    const token = await tokenFor('USER');
    const res = await book(token, eventId, { tickets: 2 });
    expect(res.status).toBe(201);
    expect(res.body.tickets).toBe(2);
    expect(res.body.status).toBe('CONFIRMED');
    expect(await seats(eventId)).toBe(8);
  });

  it('stores the total price (price x tickets), the user and the booking time', async () => {
    const token = await tokenFor('USER');
    await book(token, eventId, { tickets: 3 });
    const booking = await prisma.booking.findFirst({ include: { user: true } });
    expect(booking!.totalPrice).toBe(1500);
    expect(booking!.eventId).toBe(eventId);
    expect(booking!.user.email).toBe('user@x.com');
    expect(booking!.createdAt).toBeInstanceOf(Date);
  });

  it.each([0, -3, 1.5, '2', null])(
    'rejects tickets = %p with 400 and leaves seats unchanged',
    async (value) => {
      const token = await tokenFor('USER');
      const res = await book(token, eventId, { tickets: value });
      expect(res.status).toBe(400);
      expect(await seats(eventId)).toBe(10);
    },
  );

  it('rejects a missing tickets field with 400', async () => {
    const token = await tokenFor('USER');
    const res = await book(token, eventId, {});
    expect(res.status).toBe(400);
    expect(await seats(eventId)).toBe(10);
  });

  it('rejects more tickets than seats available with 400', async () => {
    const token = await tokenFor('USER');
    const res = await book(token, eventId, { tickets: 11 });
    expect(res.status).toBe(400);
    expect(await seats(eventId)).toBe(10);
  });

  it('rejects a sold-out event with 400', async () => {
    const token = await tokenFor('USER');
    const res = await book(token, soldOutId, { tickets: 1 });
    expect(res.status).toBe(400);
  });

  it('rejects a past event with 400', async () => {
    const token = await tokenFor('USER');
    const res = await book(token, pastEventId, { tickets: 1 });
    expect(res.status).toBe(400);
    expect(await seats(pastEventId)).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    const token = await tokenFor('USER');
    const res = await book(token, 999999, { tickets: 1 });
    expect(res.status).toBe(404);
  });

  it('never oversells the last seat when two users book at once', async () => {
    await prisma.event.update({ where: { id: eventId }, data: { seatsAvailable: 1 } });
    const t1 = await tokenFor('USER', 'u1@x.com');
    const t2 = await tokenFor('USER', 'u2@x.com');
    const results = await Promise.all([
      book(t1, eventId, { tickets: 1 }),
      book(t2, eventId, { tickets: 1 }),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 400]);
    expect(await seats(eventId)).toBe(0);
  });
});