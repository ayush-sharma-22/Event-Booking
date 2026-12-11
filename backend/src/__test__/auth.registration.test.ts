import request from 'supertest';
import { app } from '../app';

describe('POST /api/auth/register', () => {
  it('rejects a missing password with 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Ayush', email: 'a@x.com' });
    expect(res.status).toBe(400);
  });
});