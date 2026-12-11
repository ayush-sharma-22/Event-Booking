import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { createEvent } from '../services/eventService';

export const eventsRouter = Router();

eventsRouter.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    res.status(201).json(await createEvent(req.body));
  } catch (err) {
    next(err);
  }
});