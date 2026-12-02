import { Router, Request, Response } from 'express';
import User from '../models/User';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const { volunteers } = req.query;
    const filter: any = {};
    if (volunteers === 'true') filter.isVolunteer = true;
    const users = await User.find(filter).lean();
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id).lean();
    if (!user) return res.status(404).json({ error: 'Not found' });
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/volunteer', async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Not found' });
    user.isVolunteer = true;
    user.volunteerSkills = req.body.skills || [];
    await user.save();
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Deregister as volunteer
router.delete('/:id/volunteer', async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Not found' });
    user.isVolunteer = false;
    user.volunteerSkills = [];
    await user.save();
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update profile
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Not found' });
    const allowed = ['name', 'email', 'phone', 'address', 'location', 'avatar'];
    for (const key of allowed) {
      if (req.body[key] !== undefined) (user as any)[key] = req.body[key];
    }
    await user.save();
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Change password
router.patch('/:id/password', async (req: Request, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Both passwords required' });
    if (newPassword.length < 6) return res.status(400).json({ error: 'New password must be at least 6 characters' });

    const bcrypt = require('bcryptjs');
    const user = await User.findById(req.params.id).select('+password');
    if (!user) return res.status(404).json({ error: 'Not found' });

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) return res.status(401).json({ error: 'Current password is incorrect' });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
