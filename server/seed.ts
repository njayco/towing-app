import { db } from "./db";
import { jobs, driverLocations } from "@shared/schema";
import { randomUUID } from "crypto";
import { sql } from "drizzle-orm";

export async function seedDatabase() {
  const existing = await db.select().from(jobs).limit(1);
  if (existing.length > 0) return;

  const seedJobs = [
    {
      trackingToken: randomUUID().replace(/-/g, "").slice(0, 16),
      serviceType: "towing",
      vehicleType: "2019 Honda Civic",
      customerName: "Maria Santos",
      customerPhone: "+1 555-0101",
      pickupAddress: "123 Downtown, 4th St",
      pickupLat: 40.748,
      pickupLng: -73.985,
      priceCents: 15000,
      status: "open" as const,
      paid: true,
    },
    {
      trackingToken: randomUUID().replace(/-/g, "").slice(0, 16),
      serviceType: "jumpstart",
      vehicleType: "2021 Toyota Camry",
      customerName: "James Wilson",
      customerPhone: "+1 555-0102",
      pickupAddress: "Uptown, Maple Ave",
      pickupLat: 40.755,
      pickupLng: -73.978,
      priceCents: 7500,
      status: "open" as const,
      paid: true,
    },
    {
      trackingToken: randomUUID().replace(/-/g, "").slice(0, 16),
      serviceType: "flat_tire",
      vehicleType: "2020 Ford F-150",
      customerName: "Elena Rodriguez",
      customerPhone: "+1 555-0103",
      pickupAddress: "Midtown, 8th Ave",
      pickupLat: 40.752,
      pickupLng: -73.992,
      priceCents: 9000,
      status: "open" as const,
      paid: true,
    },
    {
      trackingToken: randomUUID().replace(/-/g, "").slice(0, 16),
      serviceType: "lockout",
      vehicleType: "2022 BMW 3 Series",
      customerName: "David Chen",
      customerPhone: "+1 555-0104",
      pickupAddress: "Financial District, Wall St",
      pickupLat: 40.707,
      pickupLng: -74.011,
      priceCents: 8500,
      status: "accepted" as const,
      paid: true,
      assignedDriverId: "frank",
    },
    {
      trackingToken: randomUUID().replace(/-/g, "").slice(0, 16),
      serviceType: "towing",
      vehicleType: "2018 Chevrolet Malibu",
      customerName: "Sarah Johnson",
      customerPhone: "+1 555-0105",
      pickupAddress: "Brooklyn, Atlantic Ave",
      pickupLat: 40.686,
      pickupLng: -73.977,
      priceCents: 15000,
      status: "completed" as const,
      paid: true,
      assignedDriverId: "frank",
    },
  ];

  for (const job of seedJobs) {
    await db.insert(jobs).values(job);
  }

  await db.insert(driverLocations).values({
    driverId: "frank",
    lat: 40.745,
    lng: -73.988,
  }).onConflictDoNothing();

  console.log("Database seeded with sample jobs");
}
