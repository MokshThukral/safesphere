import { Router, Request, Response } from 'express';
import Incident from '../models/Incident';
import User from '../models/User';
import CommunityPost from '../models/CommunityPost';

const router = Router();

// Dashboard stats
router.get('/stats', async (_req: Request, res: Response) => {
  try {
    const [totalIncidents, activeIncidents, resolvedIncidents, totalUsers, totalVolunteers, totalPosts, incidents] =
      await Promise.all([
        Incident.countDocuments(),
        Incident.countDocuments({ status: { $nin: ['resolved'] } }),
        Incident.countDocuments({ status: 'resolved' }),
        User.countDocuments(),
        User.countDocuments({ isVolunteer: true }),
        CommunityPost.countDocuments(),
        Incident.find().lean(),
      ]);

    // Build type/severity breakdowns
    const byType: Record<string, number> = {};
    const bySeverity: Record<string, number> = {};
    const monthlyData: Record<string, number> = {};
    let totalAlerted = 0;

    incidents.forEach((inc) => {
      byType[inc.type] = (byType[inc.type] || 0) + 1;
      bySeverity[inc.severity] = (bySeverity[inc.severity] || 0) + 1;
      totalAlerted += inc.peopleAlerted || 0;
      const month = new Date(inc.createdAt).toISOString().slice(0, 7);
      monthlyData[month] = (monthlyData[month] || 0) + 1;
    });

    // Avg response time (simulated for demo)
    const avgResponseMin = totalIncidents > 0 ? Math.floor(Math.random() * 5) + 4 : 0;

    res.json({
      totalIncidents,
      activeIncidents,
      resolvedIncidents,
      totalUsers,
      totalVolunteers,
      totalPosts,
      totalAlerted,
      avgResponseMin,
      incidentsByType: byType,
      incidentsBySeverity: bySeverity,
      monthlyData,
      pendingReview: await Incident.find({ status: 'active' }).sort({ createdAt: -1 }).limit(10).lean(),
      recentIncidents: await Incident.find().sort({ createdAt: -1 }).limit(5).lean(),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin user management
router.get('/users', async (_req: Request, res: Response) => {
  try {
    const users = await User.find().lean();
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/users/:id/admin', async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Not found' });
    user.isAdmin = !user.isAdmin;
    await user.save();
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Resolve incident (admin)
router.patch('/incidents/:id/review', async (req: Request, res: Response) => {
  try {
    const { action } = req.body;
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ error: 'Not found' });

    if (action === 'approve') {
      incident.status = 'resolved';
      incident.resolvedBy = 'Admin';
      incident.resolvedAt = new Date();
      incident.comments.push({ authorName: 'System', message: 'Incident resolved by Admin', timestamp: new Date() });
    }
    await incident.save();
    res.json(incident);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
