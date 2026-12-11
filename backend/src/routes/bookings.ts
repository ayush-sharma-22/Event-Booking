import { Router } from 'express';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { listMyBookings, cancelBooking } from '../services/bookingService';

export const bookingsRouter = Router();

bookingsRouter.get('/me', requireAuth, async (req: AuthRequest, res, next) => {
    res.json(await listMyBookings(req.user!.id));
 
});

bookingsRouter.post('/:id/cancel', requireAuth, async (req: AuthRequest, res, next) => {
    res.json(await cancelBooking(req.user!.id, Number(req.params.id)));
  
});