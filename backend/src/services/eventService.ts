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

export async function updateEvent(id: number, input: any) {
  if (!Number.isInteger(id)) throw new AppError(404, 'Event not found');
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) throw new AppError(404, 'Event not found');

  const { code, name, venue, category, date, price } = input ?? {};
  const data: Prisma.EventUpdateInput = {};

  for (const [key, value] of Object.entries({ code, name, venue, category })) {
    if (value === undefined) continue;
    if (typeof value !== 'string' || !value.trim()) {
      throw new AppError(400, `${key} must be a non-empty string`);
    }
    (data as Record<string, unknown>)[key] = value.trim();
  }
  if (date !== undefined) {
    const when = new Date(date);
    if (isNaN(when.getTime())) throw new AppError(400, 'Invalid date');
    data.date = when;
  }
  if (price !== undefined) {
    if (typeof price !== 'number' || price < 0) throw new AppError(400, 'Price must be 0 or more');
    data.price = price;
  }

  // The code must stay unique, but keeping the event's own code is fine.
  const newCode = data.code as string | undefined;
  if (newCode && newCode !== existing.code) {
    const clash = await prisma.event.findUnique({ where: { code: newCode } });
    if (clash) throw new AppError(409, 'Event code already exists');
  }

  return prisma.event.update({ where: { id }, data });
}

export async function deleteEvent(id: number) {
  if (!Number.isInteger(id)) throw new AppError(404, 'Event not found');
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) throw new AppError(404, 'Event not found');
  await prisma.event.delete({ where: { id } });
}


export async function addSeats(id: number, seats: unknown) {
  if (typeof seats !== 'number' || !Number.isInteger(seats) || seats < 1) {
    throw new AppError(400, 'seats must be a whole number of at least 1');
  }
  if (!Number.isInteger(id)) throw new AppError(404, 'Event not found');

  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) throw new AppError(404, 'Event not found');

  return prisma.event.update({
    where: { id },
    data: { seatsAvailable: { increment: seats } },
  });
}