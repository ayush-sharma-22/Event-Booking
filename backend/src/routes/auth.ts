import { Router } from 'express';

export const authRouter = Router();

authRouter.post('/register', (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (!name || !email || !password) {
    res.status(400).json({ error: 'name, email and password are required' });
    return;
  }
  res.status(201).json({ name, email });
});