import { prisma } from '../db';
import { AppError } from '../errors';
import { Prisma } from '@prisma/client';


const text = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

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




function toNumber(v: unknown, label: string) {
  const s = text(v);
  if (s === undefined) return undefined;
  const n = Number(s);
  if (isNaN(n)) throw new AppError(400, `${label} must be a number`);
  return n;
}

function toDate(v: unknown, label: string) {
  const s = text(v);
  if (s === undefined) return undefined;
  const d = new Date(s);
  if (isNaN(d.getTime())) throw new AppError(400, `${label} must be a valid date`);
  return d;
}

// Upcoming events only, soonest first. All filters are optional.
export async function searchEvents(filters: Record<string, unknown> = {}) {
  const name = text(filters.name);
  const venue = text(filters.venue);
  const category = text(filters.category);
  const minPrice = toNumber(filters.minPrice, 'minPrice');
  const maxPrice = toNumber(filters.maxPrice, 'maxPrice');
  const from = toDate(filters.from, 'from');
  const to = toDate(filters.to, 'to');

  const now = new Date();
  const where: Prisma.EventWhereInput = {
    date: { gte: from && from > now ? from : now, ...(to && { lte: to }) },
    ...(name && { name: { contains: name, mode: 'insensitive' } }),
    ...(venue && { venue: { contains: venue, mode: 'insensitive' } }),
    ...(category && { category: { equals: category, mode: 'insensitive' } }),
    ...((minPrice !== undefined || maxPrice !== undefined) && {
      price: {
        ...(minPrice !== undefined && { gte: minPrice }),
        ...(maxPrice !== undefined && { lte: maxPrice }),
      },
    }),
  };

  return prisma.event.findMany({ where, orderBy: { date: 'asc' } });
}