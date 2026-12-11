import request from 'supertest';
import { app } from '../app';
import { prisma } from '../db';
import { tokenFor } from './helpers';

let eventId: number;

beforeEach(async () => {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
  eventId = (await prisma.event.create({
    data: {
      code: 'S1', name: 'Rock Night', venue: 'City Arena', category: 'concert',
      date: new Date(Date.now() + 7 * 24 * 3600 * 1000), price: 500, seatsAvailable: 10,
    },
  })).id;
});
afterAll(async () => { await prisma.$disconnect(); });

const addSeats = (token: string, id: number, body: object) =>
  request(app).post(`/api/events/${id}/add-seats`)
    .set('Authorization', `Bearer ${token}`).send(body);

const seats = async () =>
  (await prisma.event.findUnique({ where: { id: eventId } }))!.seatsAvailable;

describe('POST /api/events/:id/add-seats', () => {
  it('rejects a request without a token with 401', async () => {
    const res = await request(app).post(`/api/events/${eventId}/add-seats`).send({ seats: 5 });
    expect(res.status).toBe(401);
  });

  it('rejects a normal user with 403', async () => {
    const token = await tokenFor('USER');
    const res = await addSeats(token, eventId, { seats: 5 });
    expect(res.status).toBe(403);
    expect(await seats()).toBe(10);
  });

  it('lets an admin add seats', async () => {
    const token = await tokenFor('ADMIN');
    const res = await addSeats(token, eventId, { seats: 50 });
    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(60);
    expect(await seats()).toBe(60);
  });

  it.each([0, -5, 2.5, '10', null])(
    'rejects seats = %p with 400 and leaves seats unchanged',
    async (value) => {
      const token = await tokenFor('ADMIN');
      const res = await addSeats(token, eventId, { seats: value });
      expect(res.status).toBe(400);
      expect(await seats()).toBe(10);
    },
  );

  it('returns 404 for an unknown event', async () => {
    const token = await tokenFor('ADMIN');
    const res = await addSeats(token, 999999, { seats: 5 });
    expect(res.status).toBe(404);
  });
});