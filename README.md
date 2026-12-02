# SafeSphere – Intelligent Neighbourhood Emergency Alert System

A production-ready MERN stack platform for real-time neighbourhood emergency alerting, volunteer coordination, and community safety.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, Tailwind CSS, Leaflet, Recharts, Socket.IO Client, Lucide Icons
- **Backend:** Node.js, Express.js, TypeScript, Mongoose, Socket.IO, JWT, bcrypt
- **Database:** MongoDB

## Quick Start

```bash
# Install all dependencies
npm run install:all

# Seed the database (requires MongoDB running)
cd server && npm run seed && cd ..

# Start development (both client + server)
npm run dev
```

**Server:** http://localhost:5000  
**Client:** http://localhost:3000  
**Default Login:** arjun@safesphere.in / password123

## Pages

| Route | Description |
|-------|-------------|
| /dashboard | Stats cards, recent incidents, safety tips |
| /map | Live Leaflet map with incident markers and type filters |
| /report | Incident report form with type icons, severity selector, anonymous toggle |
| /incidents | Filterable incident list with severity/status badges |
| /incidents/[id] | Incident detail with timeline, nearby info, share/navigate/call actions |
| /notifications | Notification feed with unread/alerts/updates tabs |
| /emergency | Quick-dial emergency numbers + nearby services with navigate buttons |
| /analytics | Analytics dashboard with stat cards, bar charts, type breakdown |
| /community | Social feed with category tabs, trending sidebar, safety tip of the day |
| /admin | Admin verification panel with approve/reject for pending reports |
| /settings | Preference management |

## API

28 REST endpoints across 7 route groups + Socket.IO real-time events.
