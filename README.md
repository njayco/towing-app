# Frankie's Elite Transport

Premium BMW iDrive-inspired towing and roadside assistance web application.

**Service Line: (516) 643-7037**

## Features

### Customer Experience
- **Splash Landing Page** - Animated loading screen with logo and "ENTER SITE" button
- **Request Help** - Service request form with vehicle details, pickup location, and payment
- **Live Tracking** - Real-time job tracking with map markers, status timeline, and dynamic ETA
- **Call Frankie's** - One-tap call to (516) 643-7037
- **Support Center** - FAQ, chat, issue reporting, and share tracking links

### Dispatch Dashboard (Frank)
- **Passcode-protected admin panel** with session-based authentication
- **4-tab workflow**: Open, Accepted, In Progress, Completed
- **Job management** - Accept, mark en route, mark arrived, complete jobs
- **Live GPS location sharing** for real-time driver tracking

### Technical Highlights
- **Real-time ETA calculation** using Mapbox Directions API with haversine distance fallback
- **Token-secured tracking links** for customer privacy
- **Persistent 3D map canvas** with Mapbox GL JS (static fallback for non-WebGL)
- **BMW iDrive aesthetic** with frosted glass panels and QuickSelect layout
- **Fixed bottom navigation bar** for mobile-first experience

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, TypeScript, Tailwind CSS, Wouter, TanStack React Query |
| Backend | Express.js, Node.js |
| Database | PostgreSQL with Drizzle ORM |
| Maps | Mapbox GL JS |
| Styling | BMW iDrive QuickSelect layout, frosted glass panels |

## Project Structure

```
client/src/
  components/    Reusable UI (MapCanvas, BottomNavBar, GlassPanel, QuickTile, StatusChip)
  pages/         Route pages (splash, home, request, track, support, profile)
  lib/           Utilities (queryClient)
server/
  routes.ts      API endpoints
  storage.ts     Database storage layer
  db.ts          Drizzle database connection
  seed.ts        Database seeding
shared/
  schema.ts      Drizzle schema, types, and constants
```

## Routes

| Path | Description |
|------|-------------|
| `/` | Splash / landing page |
| `/home` | Home with QuickSelect tiles |
| `/request` | Request help form and payment |
| `/track` | Track entry (enter job ID) |
| `/track/:jobId?t=TOKEN` | Live tracking with map and ETA |
| `/support` | Support center |
| `/profile` | Customer profile |
| `/profile/frank` | Frank dispatch dashboard (passcode protected) |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/jobs` | Create a new service request |
| GET | `/api/jobs/:id?t=TOKEN` | Get job details (token required) |
| GET | `/api/jobs/:id/eta?t=TOKEN` | Get real-time ETA and distance |
| POST | `/api/frank/auth` | Authenticate Frank with passcode |
| GET | `/api/frank/jobs?status=` | Get jobs by status (session auth) |
| POST | `/api/frank/jobs/:id/status` | Update job status (session auth) |
| POST | `/api/driver/location` | Update driver GPS location |
| GET | `/api/driver/location/:driverId` | Get driver location |

## Job Status Workflow

```
pending → open → accepted → en_route → arrived → completed
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `MAPBOX_TOKEN_PUBLIC` | Mapbox public token for maps |
| `FRANK_PASSCODE` | Frank admin passcode (default: "1234") |
| `SESSION_SECRET` | Express session secret |

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables (see above)
4. Run the development server: `npm run dev`
5. Open the app at `http://localhost:5000`

## License

Private - All rights reserved.
