import { Router } from 'express';
import { requireAuth, requireAdmin,authRequest } from '../middleware/auth';
import { createEvent,searchEvents, updateEvent, deleteEvent, addSeats } from '../services/eventService';
import { bookTickets } from '../services/bookingService';

export const eventsRouter = Router();

eventsRouter.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    res.status(201).json(await createEvent(req.body));
  } catch (err) {
    next(err);
  }
});


eventsRouter.get('/', requireAuth, async (_req, res, next) => {
  try {
    res.json(await searchEvents());
  } catch (err) {
    next(err);
  }
});

eventsRouter.get('/search', requireAuth, async (req, res, next) => {
  try {
    res.json(await searchEvents(req.query));
  } catch (err) {
    next(err);
  }
});

eventsRouter.put('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    res.json(await updateEvent(Number(req.params.id), req.body));
  } catch (err) {
    next(err);
  }
});

eventsRouter.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    await deleteEvent(Number(req.params.id));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});


eventsRouter.post('/:id/book', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const booking = await bookTickets(req.user!.id, Number(req.params.id), req.body?.tickets);
    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
});


eventsRouter.post('/:id/add-seats', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    res.json(await addSeats(Number(req.params.id), req.body?.seats));
  } catch (err) {
    next(err);
  }
});