import { Router } from 'express';
import { AppError } from '../errors';
import { registerUser } from '../services/authService';

export const authRouter = Router();

authRouter.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body ?? {};
    if (!name || !email || !password) {
      throw new AppError(400, 'name, email and password are required');
    }
    res.status(201).json(await registerUser(name, email, password));
  } catch (err) {
    next(err);
  }
});