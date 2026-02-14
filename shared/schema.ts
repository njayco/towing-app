import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, real, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const jobStatusEnum = pgEnum("job_status", [
  "pending",
  "open",
  "accepted",
  "en_route",
  "arrived",
  "completed",
  "canceled",
]);

export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  status: jobStatusEnum("status").default("pending").notNull(),
  paid: boolean("paid").default(false).notNull(),
  trackingToken: varchar("tracking_token").notNull(),
  serviceType: text("service_type").notNull(),
  vehicleType: text("vehicle_type"),
  notes: text("notes"),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  pickupAddress: text("pickup_address").notNull(),
  pickupLat: real("pickup_lat"),
  pickupLng: real("pickup_lng"),
  destAddress: text("dest_address"),
  destLat: real("dest_lat"),
  destLng: real("dest_lng"),
  priceCents: integer("price_cents").notNull(),
  stripeSessionId: text("stripe_session_id"),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  assignedDriverId: text("assigned_driver_id"),
});

export const driverLocations = pgTable("driver_locations", {
  driverId: varchar("driver_id").primaryKey(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertJobSchema = createInsertSchema(jobs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  trackingToken: true,
  paid: true,
  status: true,
  stripeSessionId: true,
  stripePaymentIntentId: true,
  assignedDriverId: true,
});

export const insertDriverLocationSchema = createInsertSchema(driverLocations).omit({
  updatedAt: true,
});

export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobs.$inferSelect;
export type InsertDriverLocation = z.infer<typeof insertDriverLocationSchema>;
export type DriverLocation = typeof driverLocations.$inferSelect;

export type JobStatus = "pending" | "open" | "accepted" | "en_route" | "arrived" | "completed" | "canceled";

export const SERVICE_TYPES = [
  { value: "towing", label: "Towing & Recovery", price: 15000 },
  { value: "jumpstart", label: "Jump Start", price: 7500 },
  { value: "flat_tire", label: "Flat Tire", price: 9000 },
  { value: "lockout", label: "Lockout Service", price: 8500 },
  { value: "fuel_delivery", label: "Fuel Delivery", price: 6500 },
  { value: "winch", label: "Winch Out", price: 12000 },
] as const;

export const STATUS_FLOW: JobStatus[] = [
  "pending",
  "open",
  "accepted",
  "en_route",
  "arrived",
  "completed",
];
