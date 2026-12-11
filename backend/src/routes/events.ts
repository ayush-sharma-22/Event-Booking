import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { createEvent,searchEvents, updateEvent, deleteEvent } from '../services/eventService';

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