import { prisma } from '../db';
import { AppError } from '../errors';

export async function bookTickets(userId: number, eventId: number, tickets: unknown) {
  if (!Number.isInteger(eventId)) throw new AppError(404, 'Event not found');
  if (typeof tickets !== 'number' || !Number.isInteger(tickets) || tickets < 1) {
    throw new AppError(400, 'tickets must be a whole number of at least 1');
  }

  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event) throw new AppError(404, 'Event not found');
    if (event.date <= new Date()) throw new AppError(400, 'Event has already started');

    // One atomic conditional update: seats drop only if enough remain.
    // Two users racing for the last seat can't both succeed.
    const { count } = await tx.event.updateMany({
      where: { id: eventId, seatsAvailable: { gte: tickets } },
      data: { seatsAvailable: { decrement: tickets } },
    });
    if (count === 0) throw new AppError(400, 'Not enough seats available');

    return tx.booking.create({
      data: { userId, eventId, tickets, totalPrice: event.price * tickets },
    });
  });
}