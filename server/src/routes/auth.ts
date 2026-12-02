import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
const secret = () => process.env.JWT_SECRET || 'secret';
const getAdminEmails = (): string[] => {
  const raw = process.env.ADMIN_EMAILS || '';
  return raw.split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
};

router.post('/signup', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password, address } = req.body;
    if (!name || !email || !phone || !password || !address) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    const existingEmail = await User.findOne({ email });
    if (existingEmail) return res.status(409).json({ error: 'Email already registered' });

    const existingPhone = await User.findOne({ phone });
    if (existingPhone) return res.status(409).json({ error: 'Phone number already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const isAdmin = getAdminEmails().includes(email.toLowerCase());
    const user = await User.create({ name, email, phone, password: hashed, address, isAdmin });
    const token = jwt.sign({ userId: user._id }, secret(), { expiresIn: '7d' });
    res.status(201).json({ token, user: { _id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin, isVolunteer: user.isVolunteer } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    // Sync admin status from env on every login
    const shouldBeAdmin = getAdminEmails().includes(user.email.toLowerCase());
    if (user.isAdmin !== shouldBeAdmin) {
      user.isAdmin = shouldBeAdmin;
      await user.save();
    }

    const token = jwt.sign({ userId: user._id }, secret(), { expiresIn: '7d' });
    res.json({ token, user: { _id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin, isVolunteer: user.isVolunteer, avatar: user.avatar } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
