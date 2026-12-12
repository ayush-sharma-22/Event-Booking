import express from 'express';
import { authRouter } from './routes/auth';
import { errorHandler } from './middleware/errorHandler';
import { eventsRouter } from './routes/events';
import { bookingsRouter } from './routes/bookings';
import cors from 'cors';

export const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/api/events', eventsRouter);
app.use('/api/bookings', bookingsRouter)
app.use(errorHandler);