import { prisma } from '../db';
import { AppError } from '../errors';

export async function createEvent(input: any) {
  const { code, name, venue, category, date, price, seatsAvailable } = input ?? {};

  if (!code || !name || !venue || !category || !date ||
      price === undefined || seatsAvailable === undefined) {
    throw new AppError(400, 'code, name, venue, category, date, price and seatsAvailable are required');
  }
  const when = new Date(date);
  if (isNaN(when.getTime())) throw new AppError(400, 'Invalid date');
  if (typeof price !== 'number' || price < 0) throw new AppError(400, 'Price must be 0 or more');
  if (!Number.isInteger(seatsAvailable) || seatsAvailable < 0) {
    throw new AppError(400, 'seatsAvailable must be a whole number, 0 or more');
  }

  const existing = await prisma.event.findUnique({ where: { code } });
  if (existing) throw new AppError(409, 'Event code already exists');

  return prisma.event.create({
    data: { code, name, venue, category, date: when, price, seatsAvailable },
  });
}