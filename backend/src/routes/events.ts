import { Router } from 'express';
import { requireAuth, requireAdmin,AuthRequest } from '../middleware/auth';
import { createEvent,searchEvents, updateEvent, deleteEvent, addSeats } from '../services/eventService';
import { bookTickets } from '../services/bookingService';

export const eventsRouter = Router();

eventsRouter.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  
    res.status(201).json(await createEvent(req.body));
  
});


eventsRouter.get('/', requireAuth, async (_req, res, next) => {
    res.json(await searchEvents());
});

eventsRouter.get('/search', requireAuth, async (req, res, next) => {
    res.json(await searchEvents(req.query));
});

eventsRouter.put('/:id', requireAuth, requireAdmin, async (req, res, next) => {
    res.json(await updateEvent(Number(req.params.id), req.body));
});

eventsRouter.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
    await deleteEvent(Number(req.params.id));
    res.status(204).send();
});


eventsRouter.post('/:id/book', requireAuth, async (req: AuthRequest, res, next) => {
    const booking = await bookTickets(req.user!.id, Number(req.params.id), req.body?.tickets);
    res.status(201).json(booking);
});


eventsRouter.post('/:id/add-seats', requireAuth, requireAdmin, async (req, res, next) => {
    res.json(await addSeats(Number(req.params.id), req.body?.seats));
});