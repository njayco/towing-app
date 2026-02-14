import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertJobSchema } from "@shared/schema";
import { seedDatabase } from "./seed";
import session from "express-session";

const FRANK_PASSCODE = process.env.FRANK_PASSCODE || "1234";

declare module "express-session" {
  interface SessionData {
    frankAuthed?: boolean;
  }
}

function requireFrankAuth(req: Request, res: Response, next: NextFunction) {
  if (req.session?.frankAuthed) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
}

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.use(
    session({
      secret: process.env.SESSION_SECRET || "frankie-session-secret",
      resave: false,
      saveUninitialized: false,
      cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 },
    })
  );

  await seedDatabase().catch((err) => console.error("Seed error:", err));

  app.get("/api/mapbox-token", (_req, res) => {
    const token = process.env.MAPBOX_TOKEN_PUBLIC || process.env.MAPBOX_TOKEN || "";
    res.json({ token });
  });

  app.get("/api/geocode/reverse", async (req, res) => {
    try {
      const { lat, lng } = req.query;
      const token = process.env.MAPBOX_TOKEN_PUBLIC || process.env.MAPBOX_TOKEN || "";
      if (!token) {
        return res.json({ address: `${lat}, ${lng}` });
      }
      const resp = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${token}&limit=1`
      );
      const data = await resp.json();
      const address = data.features?.[0]?.place_name || `${lat}, ${lng}`;
      res.json({ address });
    } catch {
      res.json({ address: `${req.query.lat}, ${req.query.lng}` });
    }
  });

  app.post("/api/jobs", async (req, res) => {
    try {
      const parsed = insertJobSchema.parse(req.body);
      const job = await storage.createJob(parsed);
      await storage.updateJobPaid(job.id, true);
      const updatedJob = await storage.getJob(job.id);
      res.json(updatedJob);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Invalid request" });
    }
  });

  app.get("/api/jobs/:id", async (req, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) return res.status(404).json({ message: "Job not found" });

      const token = req.query.t as string;
      if (token !== job.trackingToken) {
        return res.status(403).json({ message: "Invalid tracking token" });
      }

      res.json(job);
    } catch {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/jobs/:id/eta", async (req, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) return res.status(404).json({ message: "Job not found" });

      const t = req.query.t as string;
      if (t !== job.trackingToken) {
        return res.status(403).json({ message: "Invalid tracking token" });
      }

      if (job.status === "arrived") {
        return res.json({ etaMinutes: 0, distance: 0 });
      }

      if (job.status !== "en_route") {
        return res.json({ etaMinutes: null, distance: null });
      }

      const driverLoc = await storage.getDriverLocation("frank");
      if (!driverLoc || !job.pickupLat || !job.pickupLng) {
        return res.json({ etaMinutes: null, distance: null });
      }

      const mapboxToken = process.env.MAPBOX_TOKEN_PUBLIC || process.env.MAPBOX_TOKEN || "";
      let etaMinutes: number | null = null;
      let distanceKm: number | null = null;

      if (mapboxToken) {
        try {
          const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${driverLoc.lng},${driverLoc.lat};${job.pickupLng},${job.pickupLat}?access_token=${mapboxToken}`;
          const resp = await fetch(url);
          const data = await resp.json();
          if (data.routes && data.routes.length > 0) {
            const route = data.routes[0];
            etaMinutes = Math.max(1, Math.round(route.duration / 60));
            distanceKm = Math.round(route.distance / 100) / 10;
          }
        } catch {}
      }

      if (etaMinutes === null) {
        const dist = haversineDistance(driverLoc.lat, driverLoc.lng, job.pickupLat, job.pickupLng);
        distanceKm = Math.round(dist * 10) / 10;
        const avgSpeedKmh = 40;
        etaMinutes = Math.max(1, Math.round((dist / avgSpeedKmh) * 60));
      }

      res.json({ etaMinutes, distance: distanceKm });
    } catch {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/frank/auth", (req, res) => {
    const { passcode } = req.body;
    if (passcode === FRANK_PASSCODE) {
      req.session.frankAuthed = true;
      res.json({ success: true });
    } else {
      res.status(401).json({ message: "Invalid passcode" });
    }
  });

  app.get("/api/frank/jobs", requireFrankAuth, async (req, res) => {
    try {
      const statusParam = req.query.status as string || "open";
      if (statusParam === "in_progress") {
        const allJobs = await storage.getJobsByStatuses(["en_route", "arrived"]);
        return res.json(allJobs);
      }
      const allJobs = await storage.getJobsByStatus(statusParam);
      res.json(allJobs);
    } catch {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/frank/jobs/:id/status", requireFrankAuth, async (req, res) => {
    try {
      const status = req.body.status as string;
      const validStatuses = ["pending", "open", "accepted", "en_route", "arrived", "completed", "canceled"];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      const job = await storage.updateJobStatus(req.params.id, status);
      if (!job) return res.status(404).json({ message: "Job not found" });
      res.json(job);
    } catch {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/driver/location", async (req, res) => {
    try {
      const { driverId, lat, lng } = req.body;
      if (!driverId || lat == null || lng == null) {
        return res.status(400).json({ message: "Missing fields" });
      }
      const loc = await storage.updateDriverLocation({ driverId, lat, lng });
      res.json(loc);
    } catch {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/driver/location/:driverId", async (req, res) => {
    try {
      const loc = await storage.getDriverLocation(req.params.driverId);
      res.json(loc || null);
    } catch {
      res.status(500).json({ message: "Server error" });
    }
  });

  return httpServer;
}
