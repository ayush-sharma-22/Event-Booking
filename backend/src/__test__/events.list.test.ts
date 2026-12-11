import request from 'supertest';
import { app } from '../app';
import { prisma } from '../db';
import { tokenFor } from './helpers';

const DAY = 24 * 3600 * 1000;
const inDays = (n: number) => new Date(Date.now() + n * DAY);

beforeEach(async () => {
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
  await prisma.event.createMany({
    data: [
      { code: 'A1', name: 'Rock Night', venue: 'City Arena', category: 'concert', date: inDays(3), price: 500, seatsAvailable: 10 },
      { code: 'B1', name: 'Tech Summit', venue: 'Expo Hall', category: 'conference', date: inDays(10), price: 1500, seatsAvailable: 50 },
      { code: 'C1', name: 'Derby Match', venue: 'City Stadium', category: 'sports', date: inDays(20), price: 300, seatsAvailable: 100 },
      { code: 'P1', name: 'Old Show', venue: 'City Arena', category: 'concert', date: inDays(-5), price: 100, seatsAvailable: 10 },
    ],
  });
});
afterAll(async () => { await prisma.$disconnect(); });

async function get(path: string, query: Record<string, string> = {}) {
  const token = await tokenFor('USER');
  return request(app).get(path).query(query).set('Authorization', `Bearer ${token}`);
}
const codes = (res: request.Response) => res.body.map((e: any) => e.code);

describe('GET /api/events', () => {
  it('rejects a request without a token with 401', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });

  it('returns only upcoming events, soonest first', async () => {
    const res = await get('/api/events');
    expect(res.status).toBe(200);
    expect(codes(res)).toEqual(['A1', 'B1', 'C1']);
  });
});

describe('GET /api/events/search', () => {
  it('filters by name, case-insensitive and partial', async () => {
    const res = await get('/api/events/search', { name: 'rock' });
    expect(codes(res)).toEqual(['A1']);
  });

  it('filters by venue', async () => {
    const res = await get('/api/events/search', { venue: 'city' });
    expect(codes(res)).toEqual(['A1', 'C1']);
  });

  it('filters by category', async () => {
    const res = await get('/api/events/search', { category: 'sports' });
    expect(codes(res)).toEqual(['C1']);
  });

  it('filters by price range', async () => {
    const res = await get('/api/events/search', { minPrice: '400', maxPrice: '1000' });
    expect(codes(res)).toEqual(['A1']);
  });

  it('filters by date range', async () => {
    const res = await get('/api/events/search', {
      from: inDays(5).toISOString(),
      to: inDays(15).toISOString(),
    });
    expect(codes(res)).toEqual(['B1']);
  });
});