import {
  jobs, driverLocations,
  type Job, type InsertJob,
  type DriverLocation, type InsertDriverLocation,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, inArray } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  createJob(job: InsertJob): Promise<Job>;
  getJob(id: string): Promise<Job | undefined>;
  getJobsByStatus(status: string): Promise<Job[]>;
  getJobsByStatuses(statuses: string[]): Promise<Job[]>;
  updateJobStatus(id: string, status: string): Promise<Job | undefined>;
  updateJobPaid(id: string, paid: boolean): Promise<Job | undefined>;
  updateDriverLocation(loc: InsertDriverLocation): Promise<DriverLocation>;
  getDriverLocation(driverId: string): Promise<DriverLocation | undefined>;
}

export class DatabaseStorage implements IStorage {
  async createJob(insertJob: InsertJob): Promise<Job> {
    const trackingToken = randomUUID().replace(/-/g, "").slice(0, 16);
    const [job] = await db
      .insert(jobs)
      .values({ ...insertJob, trackingToken })
      .returning();
    return job;
  }

  async getJob(id: string): Promise<Job | undefined> {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
    return job || undefined;
  }

  async getJobsByStatus(status: string): Promise<Job[]> {
    const result = await db
      .select()
      .from(jobs)
      .where(eq(jobs.status, status as any))
      .orderBy(desc(jobs.createdAt));
    return result;
  }

  async getJobsByStatuses(statuses: string[]): Promise<Job[]> {
    const result = await db
      .select()
      .from(jobs)
      .where(inArray(jobs.status, statuses as any))
      .orderBy(desc(jobs.createdAt));
    return result;
  }

  async updateJobStatus(id: string, status: string): Promise<Job | undefined> {
    const [job] = await db
      .update(jobs)
      .set({ status: status as any, updatedAt: new Date() })
      .where(eq(jobs.id, id))
      .returning();
    return job || undefined;
  }

  async updateJobPaid(id: string, paid: boolean): Promise<Job | undefined> {
    const [job] = await db
      .update(jobs)
      .set({ paid, status: paid ? "open" : "pending", updatedAt: new Date() })
      .where(eq(jobs.id, id))
      .returning();
    return job || undefined;
  }

  async updateDriverLocation(loc: InsertDriverLocation): Promise<DriverLocation> {
    const existing = await this.getDriverLocation(loc.driverId);
    if (existing) {
      const [updated] = await db
        .update(driverLocations)
        .set({ lat: loc.lat, lng: loc.lng, updatedAt: new Date() })
        .where(eq(driverLocations.driverId, loc.driverId))
        .returning();
      return updated;
    }
    const [created] = await db
      .insert(driverLocations)
      .values(loc)
      .returning();
    return created;
  }

  async getDriverLocation(driverId: string): Promise<DriverLocation | undefined> {
    const [loc] = await db
      .select()
      .from(driverLocations)
      .where(eq(driverLocations.driverId, driverId));
    return loc || undefined;
  }
}

export const storage = new DatabaseStorage();
