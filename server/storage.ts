import {
  users,
  helpRequests,
  messages,
  reviews,
  helpOffers,
  type User,
  type UpsertUser,
  type HelpRequest,
  type InsertHelpRequest,
  type Message,
  type InsertMessage,
  type Review,
  type InsertReview,
  type HelpOffer,
  type InsertHelpOffer,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, ilike, sql, count } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Help request operations
  createHelpRequest(request: InsertHelpRequest): Promise<HelpRequest>;
  getHelpRequest(id: string): Promise<HelpRequest | undefined>;
  getHelpRequests(filters?: {
    status?: string;
    category?: string;
    urgency?: string;
    location?: string;
    search?: string;
  }): Promise<HelpRequest[]>;
  updateHelpRequestStatus(id: string, status: string): Promise<HelpRequest | undefined>;
  getUserHelpRequests(userId: string): Promise<HelpRequest[]>;
  
  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesForRequest(helpRequestId: string): Promise<Message[]>;
  
  // Review operations
  createReview(review: InsertReview): Promise<Review>;
  getReviewsForUser(userId: string): Promise<Review[]>;
  
  // Help offer operations
  createHelpOffer(offer: InsertHelpOffer): Promise<HelpOffer>;
  getHelpOffersForRequest(helpRequestId: string): Promise<HelpOffer[]>;
  updateHelpOfferStatus(id: string, status: string): Promise<HelpOffer | undefined>;
  
  // Stats
  getStats(): Promise<{
    totalUsers: number;
    helpsFulfilled: number;
    activeVolunteers: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Help request operations
  async createHelpRequest(request: InsertHelpRequest): Promise<HelpRequest> {
    const [helpRequest] = await db
      .insert(helpRequests)
      .values(request)
      .returning();
    return helpRequest;
  }

  async getHelpRequest(id: string): Promise<HelpRequest | undefined> {
    const [helpRequest] = await db
      .select()
      .from(helpRequests)
      .where(eq(helpRequests.id, id));
    return helpRequest;
  }

  async getHelpRequests(filters?: {
    status?: string;
    category?: string;
    urgency?: string;
    location?: string;
    search?: string;
  }): Promise<HelpRequest[]> {
    let query = db.select().from(helpRequests);
    
    if (filters) {
      const conditions = [];
      
      if (filters.status) {
        conditions.push(eq(helpRequests.status, filters.status));
      }
      if (filters.category) {
        conditions.push(eq(helpRequests.category, filters.category));
      }
      if (filters.urgency) {
        conditions.push(eq(helpRequests.urgency, filters.urgency));
      }
      if (filters.location) {
        conditions.push(ilike(helpRequests.location, `%${filters.location}%`));
      }
      if (filters.search) {
        conditions.push(
          or(
            ilike(helpRequests.title, `%${filters.search}%`),
            ilike(helpRequests.description, `%${filters.search}%`)
          )
        );
      }
      
      if (conditions.length > 0) {
        query = query.where(and(...conditions));
      }
    }
    
    return query.orderBy(desc(helpRequests.createdAt));
  }

  async updateHelpRequestStatus(id: string, status: string): Promise<HelpRequest | undefined> {
    const [helpRequest] = await db
      .update(helpRequests)
      .set({ status, updatedAt: new Date() })
      .where(eq(helpRequests.id, id))
      .returning();
    return helpRequest;
  }

  async getUserHelpRequests(userId: string): Promise<HelpRequest[]> {
    return db
      .select()
      .from(helpRequests)
      .where(eq(helpRequests.authorId, userId))
      .orderBy(desc(helpRequests.createdAt));
  }

  // Message operations
  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db
      .insert(messages)
      .values(message)
      .returning();
    return newMessage;
  }

  async getMessagesForRequest(helpRequestId: string): Promise<Message[]> {
    return db
      .select()
      .from(messages)
      .where(eq(messages.helpRequestId, helpRequestId))
      .orderBy(desc(messages.createdAt));
  }

  // Review operations
  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db
      .insert(reviews)
      .values(review)
      .returning();
    return newReview;
  }

  async getReviewsForUser(userId: string): Promise<Review[]> {
    return db
      .select()
      .from(reviews)
      .where(eq(reviews.revieweeId, userId))
      .orderBy(desc(reviews.createdAt));
  }

  // Help offer operations
  async createHelpOffer(offer: InsertHelpOffer): Promise<HelpOffer> {
    const [newOffer] = await db
      .insert(helpOffers)
      .values(offer)
      .returning();
    return newOffer;
  }

  async getHelpOffersForRequest(helpRequestId: string): Promise<HelpOffer[]> {
    return db
      .select()
      .from(helpOffers)
      .where(eq(helpOffers.helpRequestId, helpRequestId))
      .orderBy(desc(helpOffers.createdAt));
  }

  async updateHelpOfferStatus(id: string, status: string): Promise<HelpOffer | undefined> {
    const [offer] = await db
      .update(helpOffers)
      .set({ status })
      .where(eq(helpOffers.id, id))
      .returning();
    return offer;
  }

  // Stats
  async getStats(): Promise<{
    totalUsers: number;
    helpsFulfilled: number;
    activeVolunteers: number;
  }> {
    const [userCount] = await db.select({ count: sql`count(*)` }).from(users);
    const [completedHelps] = await db
      .select({ count: sql`count(*)` })
      .from(helpRequests)
      .where(eq(helpRequests.status, 'completed'));
    const [activeHelpers] = await db
      .select({ count: sql`count(distinct helper_id)` })
      .from(helpOffers)
      .where(eq(helpOffers.status, 'accepted'));

    return {
      totalUsers: Number(userCount?.count) || 0,
      helpsFulfilled: Number(completedHelps?.count) || 0,
      activeVolunteers: Number(activeHelpers?.count) || 0,
    };
  }
}

export const storage = new DatabaseStorage();
