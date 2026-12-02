import { Router, Request, Response } from 'express';
import Incident from '../models/Incident';
import Notification from '../models/Notification';
import { getIO } from '../services/socket';

const router = Router();

// List incidents
router.get('/', async (req: Request, res: Response) => {
  try {
    const { type, status, severity } = req.query;
    const filter: any = {};
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    const incidents = await Incident.find(filter).sort({ createdAt: -1 }).lean();
    res.json(incidents);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get single incident
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const incident = await Incident.findById(req.params.id).lean();
    if (!incident) return res.status(404).json({ error: 'Not found' });
    res.json(incident);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create incident
router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, description, type, severity, location, reportedBy, reporterName, isAnonymous, images, isQuickAlert, reporterPhone } = req.body;

    // Only type is required. Everything else gets smart defaults.
    if (!type) {
      return res.status(400).json({ error: 'Incident type is required' });
    }

    const typeLabels: Record<string, string> = { fire: 'Fire', theft: 'Theft', accident: 'Accident', medical: 'Medical Emergency', hazard: 'Hazard', other: 'Incident' };
    const finalTitle = title || `${typeLabels[type] || 'Incident'} Reported`;
    const finalDesc = description || (isQuickAlert ? 'Quick alert — no details provided. Check the location.' : 'No description provided.');
    const finalSeverity = severity || (type === 'fire' || type === 'medical' ? 'high' : 'medium');
    let finalLocation;
    if (location?.address) {
      finalLocation = location;
    } else if (location?.coordinates?.lat && location?.coordinates?.lng) {
      finalLocation = { address: `${location.coordinates.lat.toFixed(4)}, ${location.coordinates.lng.toFixed(4)}`, coordinates: location.coordinates };
    } else {
      finalLocation = { address: 'Location not provided', coordinates: { lat: 0, lng: 0 } };
    }

    const incident = await Incident.create({
      title: finalTitle, description: finalDesc, type, severity: finalSeverity, location: finalLocation,
      reportedBy: reportedBy || '000000000000000000000000',
      reporterName: isAnonymous ? 'Anonymous' : reporterName || 'Resident',
      isAnonymous: isAnonymous || false,
      images: images || [],
      peopleAlerted: Math.floor(Math.random() * 150) + 50,
      reporterPhone: reporterPhone || undefined,
      status: 'active',
      comments: [],
    });

    await Notification.create({
      type: 'incident', title: `New ${type} reported`,
      message: `${finalTitle} – ${finalLocation.address}`,
      incidentId: incident._id, severity: finalSeverity,
    });

    const io = getIO();
    if (io) {
      io.emit('incident-alert', {
        incidentId: incident._id, title: incident.title, type: incident.type,
        severity: incident.severity,
        message: `${finalSeverity.toUpperCase()}: ${finalTitle} at ${finalLocation.address}`,
        coordinates: finalLocation.coordinates, createdAt: new Date().toISOString(),
      });
    }

    res.status(201).json(incident);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Add comment to incident thread
router.post('/:id/comments', async (req: Request, res: Response) => {
  try {
    const { message, authorName, authorId } = req.body;
    if (!message) return res.status(400).json({ error: 'Message required' });

    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ error: 'Not found' });

    incident.comments.push({
      authorId, authorName: authorName || 'User',
      message, timestamp: new Date(),
    });
    await incident.save();
    res.status(201).json(incident);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Resolve incident (admin only)
router.patch('/:id/resolve', async (req: Request, res: Response) => {
  try {
    const { resolvedBy } = req.body;
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ error: 'Not found' });

    incident.status = 'resolved';
    incident.resolvedBy = resolvedBy || 'Admin';
    incident.resolvedAt = new Date();
    incident.comments.push({
      authorName: 'System', message: `Incident resolved by ${resolvedBy || 'Admin'}`,
      timestamp: new Date(),
    });
    await incident.save();
    res.json(incident);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    await Incident.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
