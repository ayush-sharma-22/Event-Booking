import { Router } from 'express';
import { AppError } from '../errors';
import { registerUser, loginUser } from '../services/authService';



export const authRouter = Router();

authRouter.post('/register', async (req, res, next) => {
    const { name, email, password } = req.body ?? {};
    if (!name || !email || !password) {
      throw new AppError(400, 'name, email and password are required');
    }
    res.status(201).json(await registerUser(name, email, password));
});

authRouter.post('/login', async (req, res, next) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      throw new AppError(400, 'email and password are required');
    }
    res.json(await loginUser(email, password));
  
});

