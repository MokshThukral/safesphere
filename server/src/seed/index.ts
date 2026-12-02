import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import Incident from '../models/Incident';
import EmergencyContact from '../models/EmergencyContact';
import CommunityPost from '../models/CommunityPost';
import Notification from '../models/Notification';

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/safesphere';
  await mongoose.connect(uri);
  console.log('Seeding database...');

  // Clear
  await Promise.all([User.deleteMany(), Incident.deleteMany(), EmergencyContact.deleteMany(), CommunityPost.deleteMany(), Notification.deleteMany()]);

  // Users
  const pwd = await bcrypt.hash('password123', 10);
  const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
  const [moksh, rwa, nisha, security] = await User.insertMany([
    { name: 'Moksh Thukral', email: 'mokshthukral1@gmail.com', phone: '9876543210', password: pwd, address: 'Sector 15, Near Green Park', location: { lat: 28.6139, lng: 77.209 }, isVolunteer: true, volunteerSkills: ['first_aid', 'driver'], isAdmin: adminEmails.includes('mokshthukral1@gmail.com') },
    { name: 'RWA Admin', email: 'rwa@safesphere.in', phone: '9876543211', password: pwd, address: 'Sector 10, Community Center', location: { lat: 28.615, lng: 77.211 }, isAdmin: adminEmails.includes('rwa@safesphere.in') },
    { name: 'Nisha Sharma', email: 'nisha@safesphere.in', phone: '9876543212', password: pwd, address: 'Sector 22, Block C', location: { lat: 28.618, lng: 77.205 }, isVolunteer: true, volunteerSkills: ['doctor', 'first_aid'] },
    { name: 'Security Team', email: 'security@safesphere.in', phone: '9876543213', password: pwd, address: 'Main Gate, Sector 15', location: { lat: 28.612, lng: 77.208 } },
  ]);

  // Incidents
  // Incidents across 4 dates: Dec 1-4, 2026
  const dec1 = new Date('2026-12-01T10:00:00Z');
  const dec2 = new Date('2026-12-02T14:00:00Z');
  const dec3 = new Date('2026-12-03T09:00:00Z');
  const dec4 = new Date('2026-12-04T16:00:00Z');

  const incidents = await Incident.insertMany([
    {
      title: 'Kitchen Fire in Block A',
      description: 'Fire broke out in a kitchen on the 2nd floor. Smoke spreading to the corridor.',
      type: 'fire', severity: 'high', status: 'active',
      location: { address: 'Sector 15, Block A, Flat 204', coordinates: { lat: 28.6139, lng: 77.209 } },
      reportedBy: moksh._id, reporterName: 'Moksh Thukral',
      createdAt: dec1, updatedAt: dec1,
      comments: [
        { authorName: 'Moksh Thukral', message: 'Saw smoke from the balcony. Fire seems to be in flat 204.', timestamp: new Date(dec1.getTime() + 60000) },
        { authorName: 'Security Team', message: 'Evacuating Block A. Fire extinguisher being used on site.', timestamp: new Date(dec1.getTime() + 300000) },
      ],
      respondingServices: ['Fire Station, Sector 18'],
    },
    {
      title: 'Bike Theft Near Market',
      description: 'Two bikes stolen from the parking area outside Sector 11 market.',
      type: 'theft', severity: 'low', status: 'resolved',
      location: { address: 'Sector 11, Market Parking', coordinates: { lat: 28.617, lng: 77.207 } },
      reportedBy: security._id, reporterName: 'Security Team',
      resolvedBy: 'RWA Admin', resolvedAt: new Date(dec1.getTime() + 86400000),
      createdAt: dec1, updatedAt: new Date(dec1.getTime() + 86400000),
      comments: [
        { authorName: 'Security Team', message: 'CCTV footage shows two men at 11:40 PM. Police informed.', timestamp: new Date(dec1.getTime() + 1800000) },
        { authorName: 'RWA Admin', message: 'FIR filed. One bike recovered. Marking as resolved.', timestamp: new Date(dec1.getTime() + 86400000) },
        { authorName: 'System', message: 'Incident resolved by RWA Admin', timestamp: new Date(dec1.getTime() + 86400000) },
      ],
    },
    {
      title: 'Car Accident at Main Crossing',
      description: 'Head-on collision between a car and an auto at the Sector 10 crossing.',
      type: 'accident', severity: 'medium', status: 'active',
      location: { address: 'Sector 10, Main Crossing', coordinates: { lat: 28.615, lng: 77.211 } },
      reportedBy: nisha._id, reporterName: 'Nisha Sharma',
      createdAt: dec2, updatedAt: dec2,
      comments: [
        { authorName: 'Nisha Sharma', message: 'The auto driver seems to have a head injury. I am providing first aid.', timestamp: new Date(dec2.getTime() + 120000) },
        { authorName: 'Moksh Thukral', message: 'Ambulance is on the way. I called 102.', timestamp: new Date(dec2.getTime() + 300000) },
      ],
      respondingServices: ['City Hospital Ambulance'],
    },
    {
      title: 'Water Pipeline Burst',
      description: 'Main water pipeline burst near Sector 17 road. Water flooding the street.',
      type: 'hazard', severity: 'medium', status: 'active',
      location: { address: 'Sector 17, Near Bus Stop', coordinates: { lat: 28.62, lng: 77.206 } },
      reportedBy: rwa._id, reporterName: 'RWA Admin',
      createdAt: dec3, updatedAt: dec3,
      comments: [
        { authorName: 'RWA Admin', message: 'Municipal helpline called. Avoid this road for now.', timestamp: new Date(dec3.getTime() + 600000) },
      ],
    },
    {
      title: 'Elderly Person Collapsed',
      description: 'An elderly man collapsed near the park in Sector 22. Needs immediate medical help.',
      type: 'medical', severity: 'critical', status: 'resolved',
      location: { address: 'Sector 22, Central Park', coordinates: { lat: 28.619, lng: 77.203 } },
      reportedBy: nisha._id, reporterName: 'Nisha Sharma',
      resolvedBy: 'Nisha Sharma', resolvedAt: new Date(dec3.getTime() + 3600000),
      createdAt: dec3, updatedAt: new Date(dec3.getTime() + 3600000),
      comments: [
        { authorName: 'Nisha Sharma', message: 'Patient is unconscious. I have started CPR.', timestamp: new Date(dec3.getTime() + 60000) },
        { authorName: 'Moksh Thukral', message: 'Ambulance called. ETA 8 minutes.', timestamp: new Date(dec3.getTime() + 180000) },
        { authorName: 'System', message: 'Incident resolved by Nisha Sharma', timestamp: new Date(dec3.getTime() + 3600000) },
      ],
      respondingServices: ['City Hospital Ambulance'],
    },
    {
      title: 'Stray Dog Attack',
      description: 'Aggressive stray dogs near the children playground in Sector 14. Two kids bitten.',
      type: 'other', severity: 'high', status: 'active',
      location: { address: 'Sector 14, Playground', coordinates: { lat: 28.6155, lng: 77.2115 } },
      reportedBy: moksh._id, reporterName: 'Moksh Thukral', reporterPhone: '9876543210',
      createdAt: dec4, updatedAt: dec4,
      comments: [
        { authorName: 'Moksh Thukral', message: 'Kids have been bitten. Need anti-rabies shots.', timestamp: new Date(dec4.getTime() + 60000) },
        { authorName: 'Nisha Sharma', message: 'On my way with first aid kit.', timestamp: new Date(dec4.getTime() + 180000) },
      ],
    },
    {
      title: 'Suspicious Person Near School',
      description: 'An unknown person seen loitering near the school gate during pick-up time.',
      type: 'theft', severity: 'medium', status: 'active',
      location: { address: 'Sector 12, Public School', coordinates: { lat: 28.614, lng: 77.21 } },
      reportedBy: security._id, reporterName: 'Security Team',
      createdAt: dec4, updatedAt: dec4,
      comments: [
        { authorName: 'Security Team', message: 'Male, approx 30 years, wearing blue jacket. Here for 40 minutes.', timestamp: new Date(dec4.getTime() + 300000) },
        { authorName: 'RWA Admin', message: 'Police patrol informed. Parents please be alert.', timestamp: new Date(dec4.getTime() + 600000) },
      ],
    },
  ]);

  // Emergency Contacts
  await EmergencyContact.insertMany([
    { name: 'Police', type: 'police', phone: '100', address: 'Sector 16 Police Station', distance: '1.2 km', available24x7: true, description: 'Emergency police helpline', location: { lat: 28.614, lng: 77.21 } },
    { name: 'Fire Service', type: 'fire', phone: '101', address: 'Fire Station, Sector 18', distance: '2.4 km', available24x7: true, description: 'Fire emergency services', location: { lat: 28.62, lng: 77.215 } },
    { name: 'Ambulance', type: 'ambulance', phone: '102', address: 'City Hospital', distance: '1.8 km', available24x7: true, description: 'Emergency medical services', location: { lat: 28.617, lng: 77.213 } },
    { name: 'City Hospital', type: 'ambulance', phone: '011-26543210', address: 'Sector 12, Main Road', distance: '1.8 km', available24x7: true, description: 'Nearest multi-specialty hospital' },
    { name: 'Sector 16 Police Station', type: 'police', phone: '011-26549876', address: 'Sector 16, Police Colony', distance: '1.2 km', available24x7: true, description: 'Local police station' },
    { name: 'Fire Station, Sector 18', type: 'fire', phone: '011-26541234', address: 'Sector 18, Fire Lane', distance: '2.4 km', available24x7: true, description: 'Nearest fire station' },
    { name: 'SecureGuard Pvt. Security', type: 'private', phone: '9999888877', address: 'Main Gate, Sector 15', distance: '0.3 km', available24x7: true, description: 'Private security patrol' },
  ]);

  // Community Posts
  const communityPosts = await CommunityPost.insertMany([
    {
      authorId: rwa._id, authorName: 'RWA Admin', content: 'Power outage in Sector 14 has been resolved.', category: 'all',
      likes: 24, shares: 8, comments: [{ authorId: moksh._id, authorName: 'Moksh Thukral', content: 'Thanks for the quick update!', createdAt: new Date() }],
    },
    {
      authorId: nisha._id, authorName: 'Nisha Sharma', content: 'The elderly person near Sector 22 park has been taken to hospital. He is stable now. Thank you all for the quick response.',
      incidentId: incidents[4]._id, likes: 15, shares: 4,
    },
    {
      authorId: security._id, authorName: 'Security Team', content: 'Suspicious activity reported in Sector 22. Please stay alert.', category: 'safety_tips',
      likes: 18, shares: 6,
    },
    {
      authorId: rwa._id, authorName: 'RWA Admin', content: 'Always save emergency numbers and share your live location during emergencies. Stay safe!', category: 'safety_tips',
      likes: 32, shares: 12,
    },
  ]);

  // Sync linked community posts into their incident comment threads
  for (const post of communityPosts) {
    if (post.incidentId) {
      await Incident.findByIdAndUpdate(post.incidentId, {
        $push: {
          comments: {
            authorId: post.authorId,
            authorName: post.authorName,
            message: `[Community Post] ${post.content}`,
            timestamp: post.createdAt || new Date(),
          },
        },
      });
    }
  }

  // Notifications
  await Notification.insertMany([
    { type: 'incident', title: 'Kitchen fire in Block A', message: 'Sector 15, Block A, Flat 204', incidentId: incidents[0]._id, severity: 'high' },
    { type: 'incident', title: 'Bike theft near market', message: 'Sector 11, Market Parking', incidentId: incidents[1]._id, severity: 'low' },
    { type: 'incident', title: 'Car accident at crossing', message: 'Sector 10, Main Crossing', incidentId: incidents[2]._id, severity: 'medium' },
    { type: 'incident', title: 'Water pipeline burst', message: 'Sector 17, Near Bus Stop', incidentId: incidents[3]._id, severity: 'medium' },
    { type: 'incident', title: 'Medical emergency', message: 'Sector 22, Central Park', incidentId: incidents[4]._id, severity: 'critical' },
    { type: 'incident', title: 'Stray dog attack', message: 'Sector 14, Playground', incidentId: incidents[5]._id, severity: 'high' },
    { type: 'alert', title: 'Suspicious person near school', message: 'Sector 12, Public School', incidentId: incidents[6]._id, severity: 'medium' },
  ]);

  console.log('✅ Database seeded successfully');
  await mongoose.disconnect();
}

seed().catch(console.error);
