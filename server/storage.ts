import { db } from "./db";
import {
  users, businesses, reviews, responses, authors, authorEarnings, withdrawalRequests,
  type User, type InsertUser, type Business, type InsertBusiness,
  type Review, type InsertReview, type Response, type InsertResponse,
  type Author, type InsertAuthor, type AuthorEarning, type InsertAuthorEarning,
  type WithdrawalRequest, type InsertWithdrawalRequest
} from "@shared/schema";
import { eq, desc, and, ilike, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: any): Promise<User>;

  // Businesses
  getBusiness(id: number): Promise<Business | undefined>;
  getBusinessesByOwner(ownerId: string): Promise<Business[]>;
  getBusinesses(category?: string, search?: string): Promise<(Business & { averageRating: number; reviewCount: number })[]>;
  createBusiness(business: any): Promise<Business>;
  updateBusiness(id: number, business: any): Promise<Business>;

  // Reviews
  getReviews(businessId?: number, status?: string): Promise<(Review & { author: User; responses: Response[] })[]>;
  getReview(id: number): Promise<Review | undefined>;
  createReview(review: any): Promise<Review>;
  updateReviewStatus(id: number, status: string): Promise<Review>;

  // Responses
  createResponse(response: any): Promise<Response>;

  // Analytics
  getBusinessAnalytics(businessId: number): Promise<any>;

  // Authors
  getAuthor(id: number): Promise<Author | undefined>;
  getAuthorByUserId(userId: string): Promise<Author | undefined>;
  createAuthor(author: InsertAuthor): Promise<Author>;
  updateAuthor(id: number, data: Partial<InsertAuthor>): Promise<Author>;
  
  // Author Earnings
  getAuthorEarnings(authorId: number): Promise<AuthorEarning[]>;
  createAuthorEarning(earning: InsertAuthorEarning): Promise<AuthorEarning>;
  
  // Withdrawal Requests
  getWithdrawalRequests(authorId: number): Promise<WithdrawalRequest[]>;
  createWithdrawalRequest(request: InsertWithdrawalRequest): Promise<WithdrawalRequest>;
  updateWithdrawalRequest(id: number, data: Partial<WithdrawalRequest>): Promise<WithdrawalRequest>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: any): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getBusiness(id: number): Promise<Business | undefined> {
    const [business] = await db.select().from(businesses).where(eq(businesses.id, id));
    return business;
  }

  async getBusinessesByOwner(ownerId: string): Promise<Business[]> {
    return await db.select().from(businesses).where(eq(businesses.ownerId, ownerId));
  }

  async getBusinesses(category?: string, search?: string): Promise<(Business & { averageRating: number; reviewCount: number })[]> {
    let query = db.select().from(businesses);
    if (category) query = query.where(eq(businesses.category, category)) as any;
    if (search) query = query.where(ilike(businesses.name, `%${search}%`)) as any;
    const result = await query;
    
    const withRatings = await Promise.all(result.map(async (business) => {
      const businessReviews = await db.select().from(reviews).where(
        and(eq(reviews.businessId, business.id), eq(reviews.status, "published"))
      );
      const avgRating = businessReviews.length 
        ? businessReviews.reduce((acc, r) => acc + r.rating, 0) / businessReviews.length 
        : 0;
      return { ...business, averageRating: Number(avgRating.toFixed(1)), reviewCount: businessReviews.length };
    }));
    
    return withRatings;
  }

  async createBusiness(business: any): Promise<Business> {
    const [newBusiness] = await db.insert(businesses).values({
      ...business,
      verified: business.verified || false
    }).returning();
    return newBusiness;
  }

  async updateBusiness(id: number, business: any): Promise<Business> {
    const [updated] = await db.update(businesses).set(business).where(eq(businesses.id, id)).returning();
    return updated;
  }

  async getReviews(businessId?: number, status?: string): Promise<(Review & { author: User; responses: Response[] })[]> {
    const conditions = [];
    if (businessId) conditions.push(eq(reviews.businessId, businessId));
    if (status) conditions.push(eq(reviews.status, status));

    const rows = await db.query.reviews.findMany({
      where: conditions.length ? and(...conditions) : undefined,
      with: {
        author: true,
        responses: true,
      },
      orderBy: [desc(reviews.createdAt)],
    });
    return rows as any;
  }

  async getReview(id: number): Promise<Review | undefined> {
    const [review] = await db.select().from(reviews).where(eq(reviews.id, id));
    return review;
  }

  async createReview(review: any): Promise<Review> {
    const [newReview] = await db.insert(reviews).values({
      ...review,
      status: review.status || "pending",
      sentimentScore: review.sentimentScore || 0,
      sentimentLabel: review.sentimentLabel || "neutral"
    }).returning();
    return newReview;
  }

  async updateReviewStatus(id: number, status: string): Promise<Review> {
    const [updated] = await db.update(reviews).set({ status }).where(eq(reviews.id, id)).returning();
    return updated;
  }

  async createResponse(response: any): Promise<Response> {
    const [newResponse] = await db.insert(responses).values(response).returning();
    return newResponse;
  }

  async getBusinessAnalytics(businessId: number): Promise<any> {
    const businessReviews = await db.select().from(reviews).where(eq(reviews.businessId, businessId));
    if (!businessReviews.length) return { nps: 0, averageRating: 0, totalReviews: 0, sentimentBreakdown: {} };

    const totalReviews = businessReviews.length;
    const averageRating = businessReviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews;
    const promoters = businessReviews.filter(r => (r.rating >= 9) || (r.rating === 5)).length;
    const detractors = businessReviews.filter(r => (r.rating <= 6) || (r.rating <= 3)).length;
    const nps = ((promoters - detractors) / totalReviews) * 100;

    const sentimentBreakdown = {
      positive: businessReviews.filter(r => r.sentimentLabel === 'positive').length,
      neutral: businessReviews.filter(r => r.sentimentLabel === 'neutral').length,
      negative: businessReviews.filter(r => r.sentimentLabel === 'negative').length,
    };

    return { nps: Math.round(nps), averageRating: Number(averageRating.toFixed(1)), totalReviews, sentimentBreakdown };
  }

  // Author methods
  async getAuthor(id: number): Promise<Author | undefined> {
    const [author] = await db.select().from(authors).where(eq(authors.id, id));
    return author;
  }

  async getAuthorByUserId(userId: string): Promise<Author | undefined> {
    const [author] = await db.select().from(authors).where(eq(authors.userId, userId));
    return author;
  }

  async createAuthor(author: InsertAuthor): Promise<Author> {
    const [newAuthor] = await db.insert(authors).values(author).returning();
    return newAuthor;
  }

  async updateAuthor(id: number, data: Partial<InsertAuthor>): Promise<Author> {
    const [updated] = await db.update(authors).set(data).where(eq(authors.id, id)).returning();
    return updated;
  }

  // Author earnings methods
  async getAuthorEarnings(authorId: number): Promise<AuthorEarning[]> {
    return await db.select().from(authorEarnings)
      .where(eq(authorEarnings.authorId, authorId))
      .orderBy(desc(authorEarnings.createdAt));
  }

  async createAuthorEarning(earning: InsertAuthorEarning): Promise<AuthorEarning> {
    const [newEarning] = await db.insert(authorEarnings).values(earning).returning();
    
    // Update author balance and stats
    const author = await this.getAuthor(earning.authorId);
    if (author) {
      await this.updateAuthor(author.id, {
        balance: author.balance + earning.amount,
        totalEarned: author.totalEarned + earning.amount,
        reviewsCount: earning.type === 'review' ? author.reviewsCount + 1 : author.reviewsCount,
      });
    }
    
    return newEarning;
  }

  // Withdrawal request methods
  async getWithdrawalRequests(authorId: number): Promise<WithdrawalRequest[]> {
    return await db.select().from(withdrawalRequests)
      .where(eq(withdrawalRequests.authorId, authorId))
      .orderBy(desc(withdrawalRequests.createdAt));
  }

  async createWithdrawalRequest(request: InsertWithdrawalRequest): Promise<WithdrawalRequest> {
    const [newRequest] = await db.insert(withdrawalRequests).values(request).returning();
    return newRequest;
  }

  async updateWithdrawalRequest(id: number, data: Partial<WithdrawalRequest>): Promise<WithdrawalRequest> {
    const [updated] = await db.update(withdrawalRequests).set(data).where(eq(withdrawalRequests.id, id)).returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
