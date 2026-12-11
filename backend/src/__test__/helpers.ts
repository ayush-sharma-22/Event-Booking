import request from 'supertest';
import { app } from '../app';
import { prisma } from '../db';

// Registers a user, sets their role, logs in, and returns the JWT.
export async function tokenFor(role: 'USER' | 'ADMIN', email = `${role.toLowerCase()}@x.com`) {
  await request(app).post('/api/auth/register')
    .send({ name: role, email, password: 'secret123' });
  await prisma.user.update({ where: { email }, data: { role } });
  const res = await request(app).post('/api/auth/login')
    .send({ email, password: 'secret123' });
  return res.body.token as string;
}