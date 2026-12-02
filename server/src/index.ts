import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import { initSocket } from './services/socket';

import authRoutes from './routes/auth';
import incidentRoutes from './routes/incidents';
import userRoutes from './routes/users';
import emergencyRoutes from './routes/emergency';
import communityRoutes from './routes/community';
import adminRoutes from './routes/admin';
import notificationRoutes from './routes/notifications';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

// CORS — allow multiple origins for production
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
  .split(',')
  .map((u) => u.trim());

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    if (allowedOrigins.some((allowed) => origin.startsWith(allowed) || origin.includes('vercel.app'))) {
      return callback(null, true);
    }
    callback(null, true); // Be permissive for now — tighten in production
  },
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/emergency-contacts', emergencyRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

// Start
async function start() {
  await connectDB();
  initSocket(httpServer, CLIENT_URL);
  httpServer.listen(PORT, () => {
    console.log(`🛡️  SafeSphere API running on port ${PORT}`);
    console.log(`📡 Socket.IO ready for real-time events`);
  });
}

start();
