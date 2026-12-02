import { Router, Request, Response } from 'express';
import CommunityPost from '../models/CommunityPost';
import Incident from '../models/Incident';

const router = Router();

// Get posts with populated incident info
router.get('/', async (req: Request, res: Response) => {
  try {
    const { category } = req.query;
    const filter: any = {};
    if (category && category !== 'all') filter.category = category;
    const posts = await CommunityPost.find(filter).sort({ createdAt: -1 }).lean();

    const incidentIds = posts.filter((p: any) => p.incidentId).map((p: any) => p.incidentId);
    const incidents = incidentIds.length > 0
      ? await Incident.find({ _id: { $in: incidentIds } }).select('title type severity location status').lean()
      : [];
    const incMap: Record<string, any> = {};
    incidents.forEach((inc: any) => { incMap[inc._id.toString()] = inc; });

    const enriched = posts.map((p: any) => {
      if (p.incidentId && incMap[p.incidentId.toString()]) {
        return { ...p, incident: incMap[p.incidentId.toString()] };
      }
      return p;
    });
    res.json(enriched);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create post
router.post('/', async (req: Request, res: Response) => {
  try {
    const { authorId, authorName, content, category, incidentId } = req.body;
    if (!authorId || !content) return res.status(400).json({ error: 'Missing required fields' });

    const post = await CommunityPost.create({ authorId, authorName: authorName || 'Resident', content, category, incidentId: incidentId || undefined });

    if (incidentId) {
      try {
        const incident = await Incident.findById(incidentId);
        if (incident && incident.status !== 'resolved') {
          incident.comments.push({ authorId, authorName: authorName || 'Resident', message: `[Community Post] ${content}`, timestamp: new Date() });
          await incident.save();
        }
      } catch { /* skip */ }
    }
    res.status(201).json(post);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Edit post
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const { content, userId, isAdmin } = req.body;
    if (!content) return res.status(400).json({ error: 'Content required' });

    const post = await CommunityPost.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Not found' });

    // Only author or admin can edit
    if (post.authorId.toString() !== userId && !isAdmin) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    post.content = content;
    await post.save();
    res.json(post);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete post
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { userId, isAdmin } = req.body;
    const post = await CommunityPost.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Not found' });

    if (post.authorId.toString() !== userId && !isAdmin) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    await CommunityPost.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Like toggle
router.post('/:id/like', async (req: Request, res: Response) => {
  try {
    const { userId } = req.body;
    const post = await CommunityPost.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Not found' });

    const likedBy: string[] = (post as any).likedBy || [];
    const idx = likedBy.indexOf(userId);
    if (idx === -1) { likedBy.push(userId); post.likes = (post.likes || 0) + 1; }
    else { likedBy.splice(idx, 1); post.likes = Math.max((post.likes || 0) - 1, 0); }
    (post as any).likedBy = likedBy;
    await post.save();
    res.json(post);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Add comment
router.post('/:id/comments', async (req: Request, res: Response) => {
  try {
    const { authorId, authorName, content } = req.body;
    const post = await CommunityPost.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Not found' });
    post.comments.push({ authorId, authorName: authorName || 'User', content, createdAt: new Date() });
    await post.save();
    res.status(201).json(post);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Edit comment
router.patch('/:id/comments/:commentId', async (req: Request, res: Response) => {
  try {
    const { content, userId, isAdmin } = req.body;
    if (!content) return res.status(400).json({ error: 'Content required' });

    const post = await CommunityPost.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const comment = (post.comments as any).id(req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    if (comment.authorId?.toString() !== userId && !isAdmin) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    comment.content = content;
    await post.save();
    res.json(post);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete comment
router.delete('/:id/comments/:commentId', async (req: Request, res: Response) => {
  try {
    const { userId, isAdmin } = req.body;
    const post = await CommunityPost.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const comment = (post.comments as any).id(req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    if (comment.authorId?.toString() !== userId && !isAdmin) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    comment.deleteOne();
    await post.save();
    res.json(post);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
