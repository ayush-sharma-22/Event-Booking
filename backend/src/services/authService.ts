import bcrypt from 'bcryptjs';
import { prisma } from '../db';
import { AppError } from '../errors';

export async function registerUser(name: string, email: string, password: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError(409, 'Email already registered');

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { name, email, password: hashed } });
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}