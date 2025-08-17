import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { sendPasswordResetEmail } from '../lib/mailer';
import { User } from '../models/User';

export const authRouter = Router();

function isValidEmail(email: string): boolean {
  const regex = /^[\w-.]+@([\w-]+\.)+[\w-]{2,}$/;
  return regex.test(email);
}

function isValidPassword(password: string): boolean {
  return /^(?=.*[A-Za-z])(?=.*[0-9!@#$%^&*]).{8,}$/.test(password);
}

authRouter.post('/register', async (req, res) => {
  const { name, email, password } = req.body as { name: string; email: string; password: string };
  if (!name || !email || !password) return res.status(400).json({ message: 'All fields are required' });
  if (!isValidEmail(email)) return res.status(400).json({ message: 'Invalid email' });
  if (!isValidPassword(password)) return res.status(400).json({ message: 'Weak password' });

  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ message: 'User already exists' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });
  (req.session as any).userId = user._id.toString();
  res.status(201).json({ id: user._id, name: user.name, email: user.email });
});

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  (req.session as any).userId = user._id.toString();
  res.json({ id: user._id, name: user.name, email: user.email });
});

authRouter.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ ok: true });
  });
});

authRouter.get('/me', async (req, res) => {
  const userId = (req.session as any).userId as string | undefined;
  if (!userId) return res.status(401).json({ message: 'Unauthorized' });
  const user = await User.findById(userId).select('_id name email');
  res.json(user);
});

authRouter.post('/forgot-password', async (req, res) => {
  try {
    const { email } = (req.body || {}) as { email?: string };
    if (!email || !isValidEmail(email)) return res.status(400).json({ message: 'Invalid email' });

    const user = await User.findOne({ email });
    if (!user) return res.status(200).json({ ok: true });

    const token = crypto.randomBytes(24).toString('hex');
    const expires = new Date(Date.now() + 1000 * 60 * 60 * 8);
    user.resetToken = token as any;
    user.resetTokenExpiresAt = expires as any;
    await user.save();

    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${token}`;
    await sendPasswordResetEmail(email, resetUrl);

    res.json({ ok: true });
  } catch (err: any) {
    res.status(500).json({ message: 'Mail service error.' });
  }
});

authRouter.post('/reset-password', async (req, res) => {
  const tokenFromQuery = typeof req.query?.token === 'string' ? decodeURIComponent(req.query.token as string) : '';
  const tokenFromBody = ((req.body as any)?.token as string | undefined) || '';
  const token = (tokenFromQuery || tokenFromBody).trim();
  const password = (req.body as any)?.password as string | undefined;
  if (!token || !isValidPassword(password || '')) {
    return res.status(400).json({ message: 'Invalid input' });
  }

  const user = await User.findOne({ resetToken: token, resetTokenExpiresAt: { $gt: new Date() } });
  if (!user) return res.status(400).json({ message: 'Invalid or expired token' });

  const passwordHash = await bcrypt.hash(password!, 10);
  user.passwordHash = passwordHash;
  user.resetToken = undefined;
  user.resetTokenExpiresAt = undefined as any;
  await user.save();

  res.json({ ok: true });
});


