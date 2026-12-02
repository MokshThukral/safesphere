import { Router, Request, Response } from 'express';
import Notification from '../models/Notification';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const { type, unread } = req.query;
    const filter: any = {};
    if (type) filter.type = type;
    if (unread === 'true') filter.isRead = false;
    const notifications = await Notification.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    res.json(notifications);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/read-all', async (_req: Request, res: Response) => {
  try {
    await Notification.updateMany({ isRead: false }, { isRead: true });
    res.json({ message: 'All marked as read' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Mark single notification as read
router.patch('/:id/read', async (req: Request, res: Response) => {
  try {
    const notif = await Notification.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
    if (!notif) return res.status(404).json({ error: 'Not found' });
    res.json(notif);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
