import request from 'supertest';
import { app } from '../app';
import { prisma } from '../db';
import { tokenFor } from './helpers';

const DAY = 24 * 3600 * 1000;
let eventId: number;
let pastEventId: number;

beforeEach(async () => {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
  const base = { name: 'Rock Night', venue: 'City Arena', category: 'concert', price: 500 };
  // seatsAvailable is 8 because 2 of 10 seats are already booked in these tests
  eventId = (await prisma.event.create({
    data: { ...base, code: 'M1', date: new Date(Date.now() + 7 * DAY), seatsAvailable: 8 },
  })).id;
  pastEventId = (await prisma.event.create({
    data: { ...base, code: 'M2', date: new Date(Date.now() - DAY), seatsAvailable: 8 },
  })).id;
});
afterAll(async () => { await prisma.$disconnect(); });

// Call tokenFor first so the user exists.
async function bookingFor(email: string, evId: number, tickets = 2) {
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  return prisma.booking.create({
    data: { userId: user.id, eventId: evId, tickets, totalPrice: 500 * tickets },
  });
}

const seats = async (id: number) =>
  (await prisma.event.findUnique({ where: { id } }))!.seatsAvailable;

describe('GET /api/bookings/me', () => {
  it('rejects a request without a token with 401', async () => {
    const res = await request(app).get('/api/bookings/me');
    expect(res.status).toBe(401);
  });

  it("returns only the logged-in user's bookings, newest first, with event details", async () => {
    const t1 = await tokenFor('USER', 'u1@x.com');
    await tokenFor('USER', 'u2@x.com');
    const first = await bookingFor('u1@x.com', eventId);
    const second = await bookingFor('u1@x.com', eventId, 1);
    await bookingFor('u2@x.com', eventId);

    const res = await request(app).get('/api/bookings/me')
      .set('Authorization', `Bearer ${t1}`);
    expect(res.status).toBe(200);
    expect(res.body.map((b: any) => b.id)).toEqual([second.id, first.id]);
    expect(res.body[0].event.name).toBe('Rock Night');
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  const cancel = (token: string, id: number) =>
    request(app).post(`/api/bookings/${id}/cancel`).set('Authorization', `Bearer ${token}`);

  it('rejects a request without a token with 401', async () => {
    const res = await request(app).post('/api/bookings/1/cancel');
    expect(res.status).toBe(401);
  });

  it('cancels the booking and returns its tickets to the seats', async () => {
    const token = await tokenFor('USER', 'u1@x.com');
    const booking = await bookingFor('u1@x.com', eventId, 2);
    const res = await cancel(token, booking.id);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('CANCELLED');
    expect(await seats(eventId)).toBe(10);
  });

  it("rejects cancelling someone else's booking with 403", async () => {
    await tokenFor('USER', 'u1@x.com');
    const other = await tokenFor('USER', 'u2@x.com');
    const booking = await bookingFor('u1@x.com', eventId);
    const res = await cancel(other, booking.id);
    expect(res.status).toBe(403);
    expect(await seats(eventId)).toBe(8);
  });

  it('rejects cancelling twice with 400 and does not return seats twice', async () => {
    const token = await tokenFor('USER', 'u1@x.com');
    const booking = await bookingFor('u1@x.com', eventId, 2);
    await cancel(token, booking.id);
    const res = await cancel(token, booking.id);
    expect(res.status).toBe(400);
    expect(await seats(eventId)).toBe(10);
  });

  it('rejects cancelling after the event has started with 400', async () => {
    const token = await tokenFor('USER', 'u1@x.com');
    const booking = await bookingFor('u1@x.com', pastEventId);
    const res = await cancel(token, booking.id);
    expect(res.status).toBe(400);
    expect(await seats(pastEventId)).toBe(8);
    const stored = await prisma.booking.findUnique({ where: { id: booking.id } });
    expect(stored!.status).toBe('CONFIRMED');
  });

  it('returns 404 for an unknown booking', async () => {
    const token = await tokenFor('USER', 'u1@x.com');
    const res = await cancel(token, 999999);
    expect(res.status).toBe(404);
  });
});