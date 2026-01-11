import { db } from "./db";
import {
  users, businesses, reviews, responses, authors, authorEarnings, withdrawalRequests,
  cities, userPreferences, siteVisits, businessBadges, verificationRequests, trustScoreHistory,
  reviewAppeals, fraudReports, externalPlatforms, businessExternalRatings, siteSettings,
  businessInsights, authorBonuses, reputationTrends, businessQuestions, businessClaims,
  type User, type UpsertUser, type Business, type InsertBusiness,
  type Review, type InsertReview, type Response, type InsertResponse,
  type Author, type InsertAuthor, type AuthorEarning, type InsertAuthorEarning,
  type WithdrawalRequest, type InsertWithdrawalRequest,
  type City, type UserPreferences, type SiteVisit, type InsertSiteVisit,
  type BusinessBadge, type InsertBusinessBadge,
  type VerificationRequest, type InsertVerificationRequest,
  type TrustScoreHistory, type InsertTrustScoreHistory,
  type ReviewAppeal, type InsertReviewAppeal,
  type FraudReport, type InsertFraudReport,
  type ExternalPlatform, type InsertExternalPlatform,
  type BusinessExternalRating, type InsertBusinessExternalRating,
  type SiteSetting, type BusinessInsight, type InsertBusinessInsight,
  type AuthorBonus, type InsertAuthorBonus, type ReputationTrend, type InsertReputationTrend,
  type BusinessQuestion, type InsertBusinessQuestion,
  type BusinessClaim, type InsertBusinessClaim
} from "@shared/schema";
import { eq, desc, and, or, ilike, sql, gte, isNotNull, asc } from "drizzle-orm";

export interface BusinessFilters {
  category?: string;
  industry?: string;
  city?: string;
  minRating?: number;
  search?: string;
}

export interface BusinessFilterOptions {
  categories: string[];
  industries: string[];
  cities: string[];
}

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: any): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUser(id: string, data: any): Promise<User | undefined>;
  deleteUser(id: string): Promise<void>;

  // Businesses
  getBusiness(id: number): Promise<Business | undefined>;
  getBusinessesByOwner(ownerId: string): Promise<Business[]>;
  getBusinesses(filters?: BusinessFilters): Promise<(Business & { averageRating: number; reviewCount: number })[]>;
  getBusinessFilterOptions(): Promise<BusinessFilterOptions>;
  searchBusinessesFast(term: string): Promise<{ id: number; name: string; category: string; logoUrl: string | null; averageRating: number; reviewCount: number }[]>;
  getBusinessesForMap(): Promise<{ businesses: (Business & { averageRating: number; reviewCount: number })[]; categories: string[] }>;
  getSimilarBusinesses(businessId: number): Promise<(Business & { averageRating: number; reviewCount: number })[]>;
  getBusinessesWithOwners(): Promise<(Business & { owner?: User; averageRating?: number; reviewCount?: number })[]>;
  createBusiness(business: any): Promise<Business>;
  updateBusiness(id: number, business: any): Promise<Business>;
  deleteBusiness(id: number): Promise<void>;

  // Reviews
  getReviews(businessId?: number, status?: string): Promise<(Review & { author: User; responses: Response[] })[]>;
  getReview(id: number): Promise<Review | undefined>;
  getAllReviews(): Promise<(Review & { business?: Business })[]>;
  createReview(review: any): Promise<Review>;
  updateReview(id: number, data: any): Promise<Review>;
  updateReviewStatus(id: number, status: string): Promise<Review>;
  deleteReview(id: number): Promise<void>;

  // Responses
  createResponse(response: any): Promise<Response>;

  // Analytics
  getBusinessAnalytics(businessId: number): Promise<any>;
  getReviewTrends(businessId: number, period?: string): Promise<any>;
  getBusinessRanking(businessId: number): Promise<{ position: number; total: number; category: string; city: string | null } | null>;

  // Authors
  getAuthor(id: number): Promise<Author | undefined>;
  getAuthorById(id: number): Promise<Author | undefined>;
  getAuthorByUserId(userId: string): Promise<Author | undefined>;
  getAllAuthors(): Promise<(Author & { user?: User })[]>;
  createAuthor(author: InsertAuthor): Promise<Author>;
  updateAuthor(id: number, data: Partial<InsertAuthor>): Promise<Author>;
  
  // Author Earnings
  getAuthorEarnings(authorId: number): Promise<AuthorEarning[]>;
  createAuthorEarning(earning: InsertAuthorEarning): Promise<AuthorEarning>;
  
  // Withdrawal Requests
  getWithdrawalRequests(authorId: number): Promise<WithdrawalRequest[]>;
  getAllWithdrawals(): Promise<(WithdrawalRequest & { author?: Author })[]>;
  createWithdrawalRequest(request: InsertWithdrawalRequest): Promise<WithdrawalRequest>;
  updateWithdrawalRequest(id: number, data: Partial<WithdrawalRequest>): Promise<WithdrawalRequest>;
  updateWithdrawal(id: number, data: Partial<WithdrawalRequest>): Promise<WithdrawalRequest>;
  
  // Admin
  getAdminStats(): Promise<any>;

  // Cities
  getCities(search?: string, federalDistrict?: string): Promise<City[]>;
  getCity(id: number): Promise<City | undefined>;
  getCityByName(name: string): Promise<City | undefined>;
  getFederalDistricts(): Promise<string[]>;

  // User Preferences
  getUserPreferences(userId: string): Promise<UserPreferences | undefined>;
  upsertUserPreferences(userId: string, cityId: number | null): Promise<UserPreferences>;

  // Site Visits
  recordSiteVisit(visit: InsertSiteVisit): Promise<SiteVisit>;
  getSiteVisitsStats(period: 'day' | 'week' | 'month' | 'year'): Promise<any>;
  
  // Enhanced Admin Stats
  getDetailedAdminStats(period: 'week' | 'month' | 'year'): Promise<any>;

  // Business Badges
  getBusinessBadges(businessId: number): Promise<BusinessBadge[]>;
  awardBadge(badge: InsertBusinessBadge): Promise<BusinessBadge>;
  revokeBadge(id: number): Promise<void>;
  checkAndAwardAutomaticBadges(businessId: number): Promise<BusinessBadge[]>;

  // Verification Requests
  getVerificationRequests(businessId?: number, status?: string): Promise<VerificationRequest[]>;
  createVerificationRequest(request: InsertVerificationRequest): Promise<VerificationRequest>;
  updateVerificationRequest(id: number, data: Partial<VerificationRequest>): Promise<VerificationRequest>;

  // Trust Score
  getBusinessTrustScore(businessId: number): Promise<{ score: number; components: any; isOverridden: boolean }>;
  recordTrustScore(entry: InsertTrustScoreHistory): Promise<TrustScoreHistory>;
  getTrustScoreHistory(businessId: number): Promise<TrustScoreHistory[]>;

  // Review Appeals
  createReviewAppeal(appeal: InsertReviewAppeal): Promise<ReviewAppeal>;
  getReviewAppeals(status?: string): Promise<ReviewAppeal[]>;
  updateReviewAppeal(id: number, data: Partial<ReviewAppeal>): Promise<ReviewAppeal>;

  // Fraud Reports
  createFraudReport(report: InsertFraudReport): Promise<FraudReport>;
  getFraudReports(status?: string): Promise<FraudReport[]>;
  updateFraudReport(id: number, data: Partial<FraudReport>): Promise<FraudReport>;

  // Business Questions (Q&A)
  getBusinessQuestions(businessId?: number, status?: string): Promise<BusinessQuestion[]>;
  getQuestion(id: number): Promise<BusinessQuestion | undefined>;
  getUserQuestions(userId: string): Promise<BusinessQuestion[]>;
  getAllQuestions(status?: string): Promise<(BusinessQuestion & { business?: Business })[]>;
  createQuestion(question: InsertBusinessQuestion): Promise<BusinessQuestion>;
  updateQuestion(id: number, data: Partial<BusinessQuestion>): Promise<BusinessQuestion>;
  answerQuestion(id: number, answer: string, answeredBy: string): Promise<BusinessQuestion>;
  deleteQuestion(id: number): Promise<void>;

  // External Platforms
  getExternalPlatforms(): Promise<ExternalPlatform[]>;
  getExternalPlatform(id: number): Promise<ExternalPlatform | undefined>;
  createExternalPlatform(platform: InsertExternalPlatform): Promise<ExternalPlatform>;
  updateExternalPlatform(id: number, data: Partial<ExternalPlatform>): Promise<ExternalPlatform>;
  seedDefaultPlatforms(): Promise<ExternalPlatform[]>;

  // Business External Ratings
  getBusinessExternalRatings(businessId: number): Promise<(BusinessExternalRating & { platform: ExternalPlatform })[]>;
  upsertBusinessExternalRating(rating: InsertBusinessExternalRating): Promise<BusinessExternalRating>;
  deleteBusinessExternalRating(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, username));
    return user;
  }

  async createUser(insertUser: any): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async updateUser(id: string, data: any): Promise<User | undefined> {
    const [updated] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return updated;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async getBusiness(id: number): Promise<Business | undefined> {
    const [business] = await db.select().from(businesses).where(eq(businesses.id, id));
    return business;
  }

  async getBusinessesByOwner(ownerId: string): Promise<Business[]> {
    return await db.select().from(businesses).where(eq(businesses.ownerId, ownerId));
  }

  async getBusinesses(filters?: BusinessFilters): Promise<(Business & { averageRating: number; reviewCount: number })[]> {
    const conditions = [];
    
    if (filters?.category) conditions.push(eq(businesses.category, filters.category));
    if (filters?.industry) conditions.push(eq(businesses.industry, filters.industry));
    if (filters?.city) conditions.push(eq(businesses.city, filters.city));
    if (filters?.search) conditions.push(ilike(businesses.name, `%${filters.search}%`));
    
    const result = await db.select().from(businesses).where(
      conditions.length ? and(...conditions) : undefined
    );
    
    const withRatings = await Promise.all(result.map(async (business) => {
      const businessReviews = await db.select().from(reviews).where(
        and(eq(reviews.businessId, business.id), eq(reviews.status, "published"))
      );
      const avgRating = businessReviews.length 
        ? businessReviews.reduce((acc, r) => acc + r.rating, 0) / businessReviews.length 
        : 0;
      return { ...business, averageRating: Number(avgRating.toFixed(1)), reviewCount: businessReviews.length };
    }));
    
    // Filter by minimum rating if specified
    if (filters?.minRating) {
      return withRatings.filter(b => b.averageRating >= filters.minRating!);
    }
    
    return withRatings;
  }

  async getBusinessFilterOptions(): Promise<BusinessFilterOptions> {
    // Import comprehensive filter data for all Russian cities, industries, and categories
    const { CATEGORIES, INDUSTRIES, RUSSIAN_CITIES } = await import("@shared/filter-data");
    
    return { 
      categories: CATEGORIES, 
      industries: INDUSTRIES, 
      cities: RUSSIAN_CITIES 
    };
  }

  async searchBusinessesFast(term: string): Promise<{ id: number; name: string; category: string; logoUrl: string | null; averageRating: number; reviewCount: number }[]> {
    if (!term || term.trim().length === 0) return [];
    
    const searchTerm = term.trim().toLowerCase();
    
    const result = await db.execute(sql`
      SELECT 
        b.id,
        b.name,
        b.category,
        b.logo_url as "logoUrl",
        COALESCE(ROUND(AVG(r.rating)::numeric, 1), 0) as "averageRating",
        COUNT(r.id)::int as "reviewCount"
      FROM businesses b
      LEFT JOIN reviews r ON r.business_id = b.id AND r.status = 'published'
      WHERE LOWER(b.name) LIKE ${searchTerm + '%'} OR LOWER(b.name) LIKE ${'%' + searchTerm + '%'}
      GROUP BY b.id, b.name, b.category, b.logo_url
      ORDER BY CASE WHEN LOWER(b.name) LIKE ${searchTerm + '%'} THEN 0 ELSE 1 END, b.name
      LIMIT 8
    `);
    
    return (result.rows as any[]).map(row => ({
      id: row.id,
      name: row.name,
      category: row.category,
      logoUrl: row.logoUrl,
      averageRating: Number(row.averageRating) || 0,
      reviewCount: Number(row.reviewCount) || 0,
    }));
  }

  async getBusinessesForMap(): Promise<{ businesses: (Business & { averageRating: number; reviewCount: number })[]; categories: string[] }> {
    const result = await db.execute(sql`
      SELECT 
        b.*,
        COALESCE(ROUND(AVG(r.rating)::numeric, 1), 0) as "averageRating",
        COUNT(r.id)::int as "reviewCount"
      FROM businesses b
      LEFT JOIN reviews r ON r.business_id = b.id AND r.status = 'published'
      GROUP BY b.id
      ORDER BY "averageRating" DESC, "reviewCount" DESC
    `);
    
    const businessesList = (result.rows as any[]).map(row => ({
      id: row.id,
      ownerId: row.owner_id,
      name: row.name,
      description: row.description,
      category: row.category,
      industry: row.industry,
      city: row.city,
      subscriptionPlan: row.subscription_plan,
      address: row.address,
      website: row.website,
      logoUrl: row.logo_url,
      coverImageUrl: row.cover_image_url,
      verified: row.verified,
      createdAt: row.created_at,
      latitude: row.latitude,
      longitude: row.longitude,
      phone: row.phone,
      openingHours: row.opening_hours,
      trustScoreOverride: row.trust_score_override,
      averageRating: Number(row.averageRating) || 0,
      reviewCount: Number(row.reviewCount) || 0,
    }));
    
    const categories = Array.from(new Set(businessesList.map(b => b.category).filter((x): x is string => !!x)));
    
    return { businesses: businessesList, categories };
  }

  async getSimilarBusinesses(businessId: number): Promise<(Business & { averageRating: number; reviewCount: number })[]> {
    const [business] = await db.select().from(businesses).where(eq(businesses.id, businessId));
    if (!business) return [];
    
    const result = await db.execute(sql`
      SELECT 
        b.*,
        COALESCE(ROUND(AVG(r.rating)::numeric, 1), 0) as "averageRating",
        COUNT(r.id)::int as "reviewCount"
      FROM businesses b
      LEFT JOIN reviews r ON r.business_id = b.id AND r.status = 'published'
      WHERE b.id != ${businessId}
        AND (b.category = ${business.category} OR b.industry = ${business.industry} OR b.city = ${business.city})
      GROUP BY b.id
      ORDER BY "averageRating" DESC, "reviewCount" DESC
      LIMIT 5
    `);
    
    return (result.rows as any[]).map(row => ({
      id: row.id,
      ownerId: row.owner_id,
      name: row.name,
      description: row.description,
      category: row.category,
      industry: row.industry,
      city: row.city,
      subscriptionPlan: row.subscription_plan,
      address: row.address,
      website: row.website,
      logoUrl: row.logo_url,
      coverImageUrl: row.cover_image_url,
      verified: row.verified,
      createdAt: row.created_at,
      latitude: row.latitude,
      longitude: row.longitude,
      phone: row.phone,
      openingHours: row.opening_hours,
      trustScoreOverride: row.trust_score_override,
      averageRating: Number(row.averageRating) || 0,
      reviewCount: Number(row.reviewCount) || 0,
    }));
  }

  async getBusinessesWithOwners(): Promise<(Business & { owner?: User; averageRating?: number; reviewCount?: number })[]> {
    const result = await db.execute(sql`
      SELECT 
        b.*,
        COALESCE(ROUND(AVG(r.rating)::numeric, 1), 0) as "averageRating",
        COUNT(r.id)::int as "reviewCount"
      FROM businesses b
      LEFT JOIN reviews r ON r.business_id = b.id AND r.status = 'published'
      GROUP BY b.id
      ORDER BY b.created_at DESC
    `);
    
    const businessesData = (result.rows as any[]).map(row => ({
      id: row.id,
      ownerId: row.owner_id,
      name: row.name,
      description: row.description,
      category: row.category,
      industry: row.industry,
      city: row.city,
      subscriptionPlan: row.subscription_plan,
      address: row.address,
      website: row.website,
      logoUrl: row.logo_url,
      coverImageUrl: row.cover_image_url,
      verified: row.verified,
      createdAt: row.created_at,
      latitude: row.latitude,
      longitude: row.longitude,
      phone: row.phone,
      openingHours: row.opening_hours,
      trustScoreOverride: row.trust_score_override,
      averageRating: Number(row.averageRating) || 0,
      reviewCount: Number(row.reviewCount) || 0,
    }));
    
    const withOwners = await Promise.all(businessesData.map(async (business) => {
      const [owner] = await db.select().from(users).where(eq(users.id, business.ownerId));
      return { ...business, owner };
    }));
    
    return withOwners;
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

  async deleteBusiness(id: number): Promise<void> {
    await db.delete(businesses).where(eq(businesses.id, id));
  }

  async getReviews(businessId?: number, status?: string): Promise<(Review & { author: User; responses: Response[] })[]> {
    const conditions = [];
    if (businessId) conditions.push(eq(reviews.businessId, businessId));
    if (status) conditions.push(eq(reviews.status, status as "pending" | "published" | "flagged"));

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
    const [updated] = await db.update(reviews).set({ status: status as "pending" | "published" | "flagged" }).where(eq(reviews.id, id)).returning();
    return updated;
  }

  async getAllReviews(): Promise<(Review & { business?: Business })[]> {
    const allReviews = await db.select().from(reviews).orderBy(desc(reviews.createdAt));
    const result = await Promise.all(allReviews.map(async (review) => {
      const [business] = await db.select().from(businesses).where(eq(businesses.id, review.businessId));
      return { ...review, business };
    }));
    return result;
  }

  async updateReview(id: number, data: any): Promise<Review> {
    const updateData = { ...data };
    if (updateData.createdAt && typeof updateData.createdAt === 'string') {
      updateData.createdAt = new Date(updateData.createdAt);
    }
    const [updated] = await db.update(reviews).set(updateData).where(eq(reviews.id, id)).returning();
    return updated;
  }

  async deleteReview(id: number): Promise<void> {
    await db.delete(reviews).where(eq(reviews.id, id));
  }

  async createResponse(response: any): Promise<Response> {
    const [newResponse] = await db.insert(responses).values(response).returning();
    return newResponse;
  }

  async getBusinessAnalytics(businessId: number): Promise<any> {
    // Only count published reviews for public analytics
    const businessReviews = await db.select().from(reviews).where(
      and(eq(reviews.businessId, businessId), eq(reviews.status, 'published'))
    );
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

  async getReviewTrends(businessId: number, period: string = '30d'): Promise<any> {
    if (!businessId || businessId <= 0) {
      return { reviewVolume: [], sentimentTrends: [], ratingDistribution: [], summary: { totalReviews: 0, averageRating: 0, positivePercent: 0 } };
    }
    
    const days = period === '7d' ? 7 : period === '90d' ? 90 : period === '365d' ? 365 : 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const businessReviews = await db.select().from(reviews)
      .where(and(
        eq(reviews.businessId, businessId),
        or(
          gte(reviews.createdAt, startDate),
          sql`${reviews.createdAt} IS NULL`
        )
      ))
      .orderBy(reviews.createdAt);

    // Group by date
    const dailyData: Record<string, { reviews: number; totalRating: number; positive: number; neutral: number; negative: number }> = {};
    
    // Initialize all dates in range - use base timestamp to avoid mutation issues
    const baseTime = startDate.getTime();
    for (let i = 0; i <= days; i++) {
      const date = new Date(baseTime + i * 24 * 60 * 60 * 1000);
      const dateKey = date.toISOString().split('T')[0];
      dailyData[dateKey] = { reviews: 0, totalRating: 0, positive: 0, neutral: 0, negative: 0 };
    }

    // Aggregate reviews
    businessReviews.forEach(r => {
      const dateKey = r.createdAt ? new Date(r.createdAt).toISOString().split('T')[0] : null;
      if (dateKey && dailyData[dateKey]) {
        dailyData[dateKey].reviews++;
        dailyData[dateKey].totalRating += r.rating;
        if (r.sentimentLabel === 'positive') dailyData[dateKey].positive++;
        else if (r.sentimentLabel === 'neutral') dailyData[dateKey].neutral++;
        else if (r.sentimentLabel === 'negative') dailyData[dateKey].negative++;
      }
    });

    // Convert to array with cumulative and rolling averages
    const sortedDates = Object.keys(dailyData).sort();
    let cumulativeReviews = 0;
    let cumulativeRating = 0;

    const reviewVolume = sortedDates.map(date => {
      cumulativeReviews += dailyData[date].reviews;
      cumulativeRating += dailyData[date].totalRating;
      const avgRating = cumulativeReviews > 0 ? cumulativeRating / cumulativeReviews : 0;
      return {
        date,
        reviews: dailyData[date].reviews,
        cumulative: cumulativeReviews,
        avgRating: Number(avgRating.toFixed(2)),
      };
    });

    const sentimentTrends = sortedDates.map(date => ({
      date,
      positive: dailyData[date].positive,
      neutral: dailyData[date].neutral,
      negative: dailyData[date].negative,
    }));

    // Rating distribution
    const ratingDistribution = [1, 2, 3, 4, 5].map(rating => ({
      rating,
      count: businessReviews.filter(r => r.rating === rating).length,
    }));

    // Weekly aggregation for larger periods
    const weeklyData: Record<string, { reviews: number; avgRating: number }> = {};
    if (days > 30) {
      sortedDates.forEach(date => {
        const weekStart = new Date(date);
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        const weekKey = weekStart.toISOString().split('T')[0];
        if (!weeklyData[weekKey]) weeklyData[weekKey] = { reviews: 0, avgRating: 0 };
        weeklyData[weekKey].reviews += dailyData[date].reviews;
      });
    }

    return {
      reviewVolume,
      sentimentTrends,
      ratingDistribution,
      summary: {
        totalReviews: businessReviews.length,
        averageRating: businessReviews.length > 0 
          ? Number((businessReviews.reduce((acc, r) => acc + r.rating, 0) / businessReviews.length).toFixed(1))
          : 0,
        positivePercent: businessReviews.length > 0 
          ? Math.round((businessReviews.filter(r => r.sentimentLabel === 'positive').length / businessReviews.length) * 100)
          : 0,
      }
    };
  }

  async getBusinessRanking(businessId: number): Promise<{ position: number; total: number; category: string; city: string | null } | null> {
    const business = await this.getBusiness(businessId);
    if (!business || !business.category) return null;

    const result = await db.execute(sql`
      WITH business_ratings AS (
        SELECT 
          b.id,
          b.name,
          b.category,
          b.city,
          COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) as avg_rating,
          COUNT(r.id)::int as review_count
        FROM businesses b
        LEFT JOIN reviews r ON r.business_id = b.id AND r.status = 'published'
        WHERE b.category = ${business.category}
          ${business.city ? sql`AND b.city = ${business.city}` : sql``}
        GROUP BY b.id, b.name, b.category, b.city
      ),
      ranked AS (
        SELECT 
          id,
          category,
          city,
          ROW_NUMBER() OVER (ORDER BY avg_rating DESC, review_count DESC) as position,
          COUNT(*) OVER () as total
        FROM business_ratings
      )
      SELECT position, total, category, city
      FROM ranked
      WHERE id = ${businessId}
    `);

    if (result.rows.length === 0) return null;

    const row = result.rows[0] as { position: string; total: string; category: string; city: string | null };
    return {
      position: parseInt(row.position),
      total: parseInt(row.total),
      category: row.category,
      city: row.city
    };
  }

  // Author methods
  async getAuthor(id: number): Promise<Author | undefined> {
    const [author] = await db.select().from(authors).where(eq(authors.id, id));
    return author;
  }

  async getAuthorById(id: number): Promise<Author | undefined> {
    const [author] = await db.select().from(authors).where(eq(authors.id, id));
    return author;
  }

  async getAuthorByUserId(userId: string): Promise<Author | undefined> {
    const [author] = await db.select().from(authors).where(eq(authors.userId, userId));
    return author;
  }

  async getAllAuthors(): Promise<(Author & { user?: User })[]> {
    const allAuthors = await db.select().from(authors).orderBy(desc(authors.createdAt));
    const result = await Promise.all(allAuthors.map(async (author) => {
      const [user] = await db.select().from(users).where(eq(users.id, author.userId));
      return { ...author, user };
    }));
    return result;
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

  async getAllWithdrawals(): Promise<(WithdrawalRequest & { author?: Author })[]> {
    const allWithdrawals = await db.select().from(withdrawalRequests).orderBy(desc(withdrawalRequests.createdAt));
    const result = await Promise.all(allWithdrawals.map(async (withdrawal) => {
      const [author] = await db.select().from(authors).where(eq(authors.id, withdrawal.authorId));
      return { ...withdrawal, author };
    }));
    return result;
  }

  async updateWithdrawal(id: number, data: Partial<WithdrawalRequest>): Promise<WithdrawalRequest> {
    const [updated] = await db.update(withdrawalRequests).set(data).where(eq(withdrawalRequests.id, id)).returning();
    return updated;
  }

  async getAdminStats(): Promise<any> {
    const [usersCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [businessesCount] = await db.select({ count: sql<number>`count(*)` }).from(businesses);
    const [reviewsCount] = await db.select({ count: sql<number>`count(*)` }).from(reviews);
    const [authorsCount] = await db.select({ count: sql<number>`count(*)` }).from(authors);
    const pendingWithdrawalsResult = await db.select().from(withdrawalRequests).where(eq(withdrawalRequests.status, 'pending'));
    const completedWithdrawals = await db.select().from(withdrawalRequests).where(eq(withdrawalRequests.status, 'completed'));
    const totalPaidOut = completedWithdrawals.reduce((acc, w) => acc + w.amount, 0);
    
    const uniquePaidUsers = new Set(completedWithdrawals.map(w => w.authorId)).size;
    const pendingPayoutAmount = pendingWithdrawalsResult.reduce((acc, w) => acc + w.amount, 0);

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const allReviews = await db.select().from(reviews).orderBy(desc(reviews.createdAt));
    const newReviewsWeek = allReviews.filter(r => r.createdAt && new Date(r.createdAt) >= sevenDaysAgo).length;
    const newReviewsMonth = allReviews.filter(r => r.createdAt && new Date(r.createdAt) >= thirtyDaysAgo).length;
    const oldReviews = allReviews.filter(r => !r.createdAt || new Date(r.createdAt) < thirtyDaysAgo).length;
    
    const avgReviewsPerWeek = newReviewsMonth / 4;
    const forecastNextWeek = Math.round(avgReviewsPerWeek);
    const forecastNextMonth = Math.round(avgReviewsPerWeek * 4);

    return {
      totalUsers: Number(usersCount.count),
      totalBusinesses: Number(businessesCount.count),
      totalReviews: Number(reviewsCount.count),
      totalAuthors: Number(authorsCount.count),
      pendingWithdrawals: pendingWithdrawalsResult.length,
      totalPaidOut,
      payouts: {
        totalAmount: totalPaidOut,
        uniqueUsers: uniquePaidUsers,
        pendingAmount: pendingPayoutAmount,
        pendingCount: pendingWithdrawalsResult.length,
      },
      reviewAnalytics: {
        newThisWeek: newReviewsWeek,
        newThisMonth: newReviewsMonth,
        older: oldReviews,
        forecastNextWeek,
        forecastNextMonth,
      },
    };
  }

  // Cities
  async getCities(search?: string, federalDistrict?: string): Promise<City[]> {
    const conditions = [];
    if (search) {
      conditions.push(ilike(cities.name, `%${search}%`));
    }
    if (federalDistrict) {
      conditions.push(eq(cities.federalDistrict, federalDistrict));
    }
    
    const query = conditions.length > 0 
      ? db.select().from(cities).where(and(...conditions)).orderBy(desc(cities.population))
      : db.select().from(cities).orderBy(desc(cities.population));
    
    return await query;
  }

  async getCity(id: number): Promise<City | undefined> {
    const [city] = await db.select().from(cities).where(eq(cities.id, id));
    return city;
  }

  async getCityByName(name: string): Promise<City | undefined> {
    const [city] = await db.select().from(cities).where(eq(cities.name, name));
    return city;
  }

  async getFederalDistricts(): Promise<string[]> {
    const result = await db.selectDistinct({ federalDistrict: cities.federalDistrict }).from(cities);
    return result.map(r => r.federalDistrict).filter((d): d is string => d !== null);
  }

  // User Preferences
  async getUserPreferences(userId: string): Promise<UserPreferences | undefined> {
    const [prefs] = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId));
    return prefs;
  }

  async upsertUserPreferences(userId: string, cityId: number | null): Promise<UserPreferences> {
    const existing = await this.getUserPreferences(userId);
    if (existing) {
      const [updated] = await db.update(userPreferences)
        .set({ cityId, updatedAt: new Date() })
        .where(eq(userPreferences.userId, userId))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(userPreferences)
        .values({ userId, cityId })
        .returning();
      return created;
    }
  }

  // Site Visits
  async recordSiteVisit(visit: InsertSiteVisit): Promise<SiteVisit> {
    const [created] = await db.insert(siteVisits).values(visit).returning();
    return created;
  }

  async getSiteVisitsStats(period: 'day' | 'week' | 'month' | 'year'): Promise<any> {
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case 'day':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    const visits = await db.select().from(siteVisits).where(gte(siteVisits.createdAt, startDate));
    const uniqueVisitors = new Set(visits.map(v => v.visitorId)).size;
    
    return {
      totalVisits: visits.length,
      uniqueVisitors,
      period,
    };
  }

  async getDetailedAdminStats(period: 'week' | 'month' | 'year'): Promise<any> {
    const now = new Date();
    let startDate: Date;
    let groupBy: string;
    
    switch (period) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        groupBy = 'day';
        break;
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        groupBy = 'day';
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        groupBy = 'month';
        break;
    }

    // Get all entities for grouping
    const allUsers = await db.select().from(users).where(gte(users.createdAt, startDate));
    const allBusinesses = await db.select().from(businesses).where(gte(businesses.createdAt, startDate));
    const allReviews = await db.select().from(reviews).where(gte(reviews.createdAt, startDate));
    const allVisits = await db.select().from(siteVisits).where(gte(siteVisits.createdAt, startDate));

    // Group data by time periods
    const groupData = (items: any[], dateField: string) => {
      const grouped: Record<string, number> = {};
      
      items.forEach(item => {
        const date = new Date(item[dateField]);
        let key: string;
        
        if (groupBy === 'day') {
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        } else if (groupBy === 'week') {
          const weekNum = Math.ceil((date.getDate() + new Date(date.getFullYear(), date.getMonth(), 1).getDay()) / 7);
          key = `${date.getFullYear()}-W${weekNum}`;
        } else {
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        }
        
        grouped[key] = (grouped[key] || 0) + 1;
      });
      
      return grouped;
    };

    // Fill in missing periods with zeros
    const fillPeriods = (data: Record<string, number>) => {
      const result: { date: string; count: number }[] = [];
      const current = new Date(startDate);
      
      while (current <= now) {
        let key: string;
        if (groupBy === 'day') {
          key = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(current.getDate()).padStart(2, '0')}`;
          current.setDate(current.getDate() + 1);
        } else if (groupBy === 'week') {
          const weekNum = Math.ceil((current.getDate() + new Date(current.getFullYear(), current.getMonth(), 1).getDay()) / 7);
          key = `${current.getFullYear()}-W${weekNum}`;
          current.setDate(current.getDate() + 7);
        } else {
          key = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}`;
          current.setMonth(current.getMonth() + 1);
        }
        
        if (!result.find(r => r.date === key)) {
          result.push({ date: key, count: data[key] || 0 });
        }
      }
      
      return result;
    };

    const usersGrouped = groupData(allUsers, 'createdAt');
    const businessesGrouped = groupData(allBusinesses, 'createdAt');
    const reviewsGrouped = groupData(allReviews, 'createdAt');
    const visitsGrouped = groupData(allVisits, 'createdAt');

    // Get totals
    const [totalUsersCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [totalBusinessesCount] = await db.select({ count: sql<number>`count(*)` }).from(businesses);
    const [totalReviewsCount] = await db.select({ count: sql<number>`count(*)` }).from(reviews);

    return {
      period,
      totals: {
        users: Number(totalUsersCount.count),
        businesses: Number(totalBusinessesCount.count),
        reviews: Number(totalReviewsCount.count),
        newUsers: allUsers.length,
        newBusinesses: allBusinesses.length,
        newReviews: allReviews.length,
        visits: allVisits.length,
        uniqueVisitors: new Set(allVisits.map(v => v.visitorId)).size,
      },
      charts: {
        users: fillPeriods(usersGrouped),
        businesses: fillPeriods(businessesGrouped),
        reviews: fillPeriods(reviewsGrouped),
        visits: fillPeriods(visitsGrouped),
      },
    };
  }

  // Business Badges
  async getBusinessBadges(businessId: number): Promise<BusinessBadge[]> {
    return await db.select().from(businessBadges)
      .where(eq(businessBadges.businessId, businessId))
      .orderBy(desc(businessBadges.awardedAt));
  }

  async awardBadge(badge: InsertBusinessBadge): Promise<BusinessBadge> {
    // Check if badge already exists
    const existing = await db.select().from(businessBadges)
      .where(and(
        eq(businessBadges.businessId, badge.businessId),
        eq(businessBadges.badgeType, badge.badgeType)
      ));
    
    if (existing.length > 0) {
      return existing[0];
    }
    
    const [newBadge] = await db.insert(businessBadges).values(badge).returning();
    return newBadge;
  }

  async revokeBadge(id: number): Promise<void> {
    await db.delete(businessBadges).where(eq(businessBadges.id, id));
  }

  async checkAndAwardAutomaticBadges(businessId: number): Promise<BusinessBadge[]> {
    const business = await this.getBusiness(businessId);
    if (!business) return [];

    const allReviews = await db.select().from(reviews)
      .where(and(
        eq(reviews.businessId, businessId),
        eq(reviews.status, 'published')
      ));

    const totalReviews = allReviews.length;
    const avgRating = totalReviews > 0 
      ? allReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews 
      : 0;

    const awardedBadges: BusinessBadge[] = [];

    // Trusted Seller badge: 50+ reviews with 4.0+ rating
    if (totalReviews >= 50 && avgRating >= 4.0) {
      const badge = await this.awardBadge({ 
        businessId, 
        badgeType: 'trusted_seller',
        metadata: JSON.stringify({ reviewCount: totalReviews, avgRating })
      });
      awardedBadges.push(badge);
    }

    // Top Rated badge: 4.5+ rating
    if (avgRating >= 4.5 && totalReviews >= 5) {
      const badge = await this.awardBadge({ 
        businessId, 
        badgeType: 'top_rated',
        metadata: JSON.stringify({ avgRating })
      });
      awardedBadges.push(badge);
    }

    // Premium Support badge: business or pro plan
    if (business.subscriptionPlan === 'business' || business.subscriptionPlan === 'pro') {
      const badge = await this.awardBadge({ 
        businessId, 
        badgeType: 'premium_support',
        metadata: JSON.stringify({ plan: business.subscriptionPlan })
      });
      awardedBadges.push(badge);
    }

    // Verified badge: if business is verified
    if (business.verified) {
      const badge = await this.awardBadge({ 
        businessId, 
        badgeType: 'verified',
        metadata: null
      });
      awardedBadges.push(badge);
    }

    return awardedBadges;
  }

  // Verification Requests
  async getVerificationRequests(businessId?: number, status?: string): Promise<VerificationRequest[]> {
    let query = db.select().from(verificationRequests);
    
    const conditions = [];
    if (businessId) conditions.push(eq(verificationRequests.businessId, businessId));
    if (status) conditions.push(eq(verificationRequests.status, status as any));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }
    
    return await query.orderBy(desc(verificationRequests.submittedAt));
  }

  async createVerificationRequest(request: InsertVerificationRequest): Promise<VerificationRequest> {
    const [newRequest] = await db.insert(verificationRequests).values(request).returning();
    return newRequest;
  }

  async updateVerificationRequest(id: number, data: Partial<VerificationRequest>): Promise<VerificationRequest> {
    const [updated] = await db.update(verificationRequests)
      .set({ ...data, reviewedAt: new Date() })
      .where(eq(verificationRequests.id, id))
      .returning();
    return updated;
  }

  // Trust Score
  async getBusinessTrustScore(businessId: number): Promise<{ score: number; components: any; isOverridden: boolean }> {
    const business = await this.getBusiness(businessId);
    if (!business) return { score: 0, components: {}, isOverridden: false };

    // If admin has set an override, use it
    if (business.trustScoreOverride !== null && business.trustScoreOverride !== undefined) {
      return { 
        score: business.trustScoreOverride, 
        components: { adminOverride: business.trustScoreOverride },
        isOverridden: true 
      };
    }

    const badges = await this.getBusinessBadges(businessId);
    const allReviews = await db.select().from(reviews)
      .where(and(
        eq(reviews.businessId, businessId),
        eq(reviews.status, 'published')
      ));

    const totalReviews = allReviews.length;
    const avgRating = totalReviews > 0 
      ? allReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews 
      : 0;

    // Calculate trust score components (0-100)
    const components = {
      verified: business.verified ? 20 : 0,
      rating: Math.min(20, (avgRating / 5) * 20),
      reviewCount: Math.min(20, (totalReviews / 100) * 20),
      badges: Math.min(15, badges.length * 3),
      profileComplete: (
        (business.description ? 5 : 0) +
        (business.logoUrl ? 5 : 0) +
        (business.coverImageUrl ? 5 : 0) +
        (business.phone ? 5 : 0) +
        (business.website ? 5 : 0)
      ),
    };

    const score = Math.min(100, Math.round(
      components.verified + 
      components.rating + 
      components.reviewCount + 
      components.badges + 
      components.profileComplete
    ));

    return { score, components, isOverridden: false };
  }

  async recordTrustScore(entry: InsertTrustScoreHistory): Promise<TrustScoreHistory> {
    const [record] = await db.insert(trustScoreHistory).values(entry).returning();
    return record;
  }

  async getTrustScoreHistory(businessId: number): Promise<TrustScoreHistory[]> {
    return await db.select().from(trustScoreHistory)
      .where(eq(trustScoreHistory.businessId, businessId))
      .orderBy(desc(trustScoreHistory.recordedAt));
  }

  // Review Appeals
  async createReviewAppeal(appeal: InsertReviewAppeal): Promise<ReviewAppeal> {
    const [newAppeal] = await db.insert(reviewAppeals).values(appeal).returning();
    return newAppeal;
  }

  async getReviewAppeals(status?: string): Promise<ReviewAppeal[]> {
    if (status) {
      return await db.select().from(reviewAppeals)
        .where(eq(reviewAppeals.status, status))
        .orderBy(desc(reviewAppeals.createdAt));
    }
    return await db.select().from(reviewAppeals).orderBy(desc(reviewAppeals.createdAt));
  }

  async updateReviewAppeal(id: number, data: Partial<ReviewAppeal>): Promise<ReviewAppeal> {
    const [updated] = await db.update(reviewAppeals)
      .set(data)
      .where(eq(reviewAppeals.id, id))
      .returning();
    return updated;
  }

  // Fraud Reports
  async createFraudReport(report: InsertFraudReport): Promise<FraudReport> {
    const [newReport] = await db.insert(fraudReports).values(report).returning();
    return newReport;
  }

  async getFraudReports(status?: string): Promise<FraudReport[]> {
    if (status) {
      return await db.select().from(fraudReports)
        .where(eq(fraudReports.status, status))
        .orderBy(desc(fraudReports.createdAt));
    }
    return await db.select().from(fraudReports).orderBy(desc(fraudReports.createdAt));
  }

  async updateFraudReport(id: number, data: Partial<FraudReport>): Promise<FraudReport> {
    const [updated] = await db.update(fraudReports)
      .set(data)
      .where(eq(fraudReports.id, id))
      .returning();
    return updated;
  }

  // Business Questions (Q&A)
  async getBusinessQuestions(businessId?: number, status?: string): Promise<BusinessQuestion[]> {
    const conditions = [];
    if (businessId) conditions.push(eq(businessQuestions.businessId, businessId));
    if (status) conditions.push(eq(businessQuestions.status, status as any));
    
    return await db.select().from(businessQuestions)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(businessQuestions.createdAt));
  }

  async getQuestion(id: number): Promise<BusinessQuestion | undefined> {
    const [question] = await db.select().from(businessQuestions).where(eq(businessQuestions.id, id));
    return question;
  }

  async getUserQuestions(userId: string): Promise<BusinessQuestion[]> {
    return await db.select().from(businessQuestions)
      .where(eq(businessQuestions.authorId, userId))
      .orderBy(desc(businessQuestions.createdAt));
  }

  async getAllQuestions(status?: string): Promise<(BusinessQuestion & { business?: Business })[]> {
    const questions = status 
      ? await db.select().from(businessQuestions)
          .where(eq(businessQuestions.status, status as any))
          .orderBy(desc(businessQuestions.createdAt))
      : await db.select().from(businessQuestions).orderBy(desc(businessQuestions.createdAt));
    
    return await Promise.all(questions.map(async (q) => {
      const [business] = await db.select().from(businesses).where(eq(businesses.id, q.businessId));
      return { ...q, business };
    }));
  }

  async createQuestion(question: InsertBusinessQuestion): Promise<BusinessQuestion> {
    const [created] = await db.insert(businessQuestions).values(question).returning();
    return created;
  }

  async updateQuestion(id: number, data: Partial<BusinessQuestion>): Promise<BusinessQuestion> {
    const [updated] = await db.update(businessQuestions)
      .set(data)
      .where(eq(businessQuestions.id, id))
      .returning();
    return updated;
  }

  async answerQuestion(id: number, answer: string, answeredBy: string): Promise<BusinessQuestion> {
    const [updated] = await db.update(businessQuestions)
      .set({ 
        answer, 
        answeredBy, 
        status: "answered", 
        answeredAt: new Date() 
      })
      .where(eq(businessQuestions.id, id))
      .returning();
    return updated;
  }

  async deleteQuestion(id: number): Promise<void> {
    await db.delete(businessQuestions).where(eq(businessQuestions.id, id));
  }

  // External Platforms
  async getExternalPlatforms(): Promise<ExternalPlatform[]> {
    return await db.select().from(externalPlatforms)
      .where(eq(externalPlatforms.isActive, true))
      .orderBy(asc(externalPlatforms.displayOrder));
  }

  async getExternalPlatform(id: number): Promise<ExternalPlatform | undefined> {
    const [platform] = await db.select().from(externalPlatforms).where(eq(externalPlatforms.id, id));
    return platform;
  }

  async createExternalPlatform(platform: InsertExternalPlatform): Promise<ExternalPlatform> {
    const [created] = await db.insert(externalPlatforms).values(platform).returning();
    return created;
  }

  async updateExternalPlatform(id: number, data: Partial<ExternalPlatform>): Promise<ExternalPlatform> {
    const [updated] = await db.update(externalPlatforms)
      .set(data)
      .where(eq(externalPlatforms.id, id))
      .returning();
    return updated;
  }

  async seedDefaultPlatforms(): Promise<ExternalPlatform[]> {
    const defaultPlatforms = [
      { name: "Wikick", slug: "wikick", displayOrder: 0, isActive: true, isSystemPlatform: true },
      { name: "Яндекс Карты", slug: "yandex", displayOrder: 1, isActive: true, isSystemPlatform: false },
      { name: "Отзовик", slug: "otzovik", displayOrder: 2, isActive: true, isSystemPlatform: false },
      { name: "2ГИС", slug: "2gis", displayOrder: 3, isActive: true, isSystemPlatform: false },
      { name: "Google Maps", slug: "google", displayOrder: 4, isActive: true, isSystemPlatform: false },
      { name: "Flamp", slug: "flamp", displayOrder: 5, isActive: true, isSystemPlatform: false },
      { name: "Zoon", slug: "zoon", displayOrder: 6, isActive: true, isSystemPlatform: false },
    ];

    const results: ExternalPlatform[] = [];
    for (const platform of defaultPlatforms) {
      const existing = await db.select().from(externalPlatforms).where(eq(externalPlatforms.slug, platform.slug));
      if (existing.length === 0) {
        const [created] = await db.insert(externalPlatforms).values(platform).returning();
        results.push(created);
      } else {
        results.push(existing[0]);
      }
    }
    return results;
  }

  // Business External Ratings
  async getBusinessExternalRatings(businessId: number): Promise<(BusinessExternalRating & { platform: ExternalPlatform })[]> {
    const ratings = await db.select().from(businessExternalRatings)
      .where(eq(businessExternalRatings.businessId, businessId));
    
    const withPlatforms = await Promise.all(ratings.map(async (rating) => {
      const [platform] = await db.select().from(externalPlatforms)
        .where(eq(externalPlatforms.id, rating.platformId));
      return { ...rating, platform };
    }));
    
    return withPlatforms.sort((a, b) => a.platform.displayOrder - b.platform.displayOrder);
  }

  async upsertBusinessExternalRating(rating: InsertBusinessExternalRating): Promise<BusinessExternalRating> {
    const existing = await db.select().from(businessExternalRatings)
      .where(and(
        eq(businessExternalRatings.businessId, rating.businessId),
        eq(businessExternalRatings.platformId, rating.platformId)
      ));
    
    if (existing.length > 0) {
      const [updated] = await db.update(businessExternalRatings)
        .set({ ...rating, lastUpdatedAt: new Date() })
        .where(eq(businessExternalRatings.id, existing[0].id))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(businessExternalRatings).values(rating).returning();
    return created;
  }

  async deleteBusinessExternalRating(id: number): Promise<void> {
    await db.delete(businessExternalRatings).where(eq(businessExternalRatings.id, id));
  }

  // Calculate Wikick rating from published reviews
  async getWikickRating(businessId: number): Promise<{ rating: number | null; reviewCount: number }> {
    const result = await db.select({
      avgRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
      count: sql<number>`COUNT(*)`,
    })
      .from(reviews)
      .where(and(
        eq(reviews.businessId, businessId),
        eq(reviews.status, 'published')
      ));
    
    const count = Number(result[0]?.count) || 0;
    const avgRating = count > 0 ? Number(result[0]?.avgRating) : null;
    
    return { rating: avgRating ? Math.round(avgRating * 10) / 10 : null, reviewCount: count };
  }

  // Get network rating with weighted average
  async getNetworkRating(businessId: number): Promise<{
    wikickRating: number | null;
    wikickReviewCount: number;
    sources: { platform: ExternalPlatform; rating: number | null; reviewCount: number | null; externalUrl: string | null; isSystem: boolean }[];
    weightedAverage: number | null;
    totalReviewCount: number;
    platformCount: number;
  }> {
    // Get Wikick rating
    const wikick = await this.getWikickRating(businessId);
    
    // Get external ratings
    const externalRatings = await this.getBusinessExternalRatings(businessId);
    
    // Get Wikick platform info
    const [wikickPlatform] = await db.select().from(externalPlatforms)
      .where(eq(externalPlatforms.slug, 'wikick'));
    
    // Build sources array starting with Wikick
    const sources: { platform: ExternalPlatform; rating: number | null; reviewCount: number | null; externalUrl: string | null; isSystem: boolean }[] = [];
    
    if (wikickPlatform) {
      sources.push({
        platform: wikickPlatform,
        rating: wikick.rating,
        reviewCount: wikick.reviewCount,
        externalUrl: null,
        isSystem: true,
      });
    }
    
    // Add external ratings (excluding any duplicate wikick entries)
    for (const ext of externalRatings) {
      if (ext.platform.slug !== 'wikick') {
        sources.push({
          platform: ext.platform,
          rating: ext.rating,
          reviewCount: ext.reviewCount,
          externalUrl: ext.externalUrl,
          isSystem: ext.platform.isSystemPlatform || false,
        });
      }
    }
    
    // Calculate weighted average
    let totalWeight = 0;
    let weightedSum = 0;
    let totalReviewCount = 0;
    let platformCount = 0;
    
    // Include Wikick
    if (wikick.rating !== null && wikick.reviewCount > 0) {
      weightedSum += wikick.rating * wikick.reviewCount;
      totalWeight += wikick.reviewCount;
      totalReviewCount += wikick.reviewCount;
      platformCount++;
    }
    
    // Include external platforms
    for (const ext of externalRatings) {
      if (ext.platform.slug !== 'wikick' && ext.rating !== null) {
        const count = ext.reviewCount || 1; // Default to 1 if no count
        weightedSum += ext.rating * count;
        totalWeight += count;
        totalReviewCount += count;
        platformCount++;
      }
    }
    
    const weightedAverage = totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 10) / 10 : null;
    
    return {
      wikickRating: wikick.rating,
      wikickReviewCount: wikick.reviewCount,
      sources: sources.sort((a, b) => a.platform.displayOrder - b.platform.displayOrder),
      weightedAverage,
      totalReviewCount,
      platformCount,
    };
  }

  // Site Settings
  async getSiteSetting(key: string): Promise<string | undefined> {
    const [setting] = await db.select().from(siteSettings).where(eq(siteSettings.key, key));
    return setting?.value;
  }

  async setSiteSetting(key: string, value: string, updatedBy?: string): Promise<SiteSetting> {
    const existing = await db.select().from(siteSettings).where(eq(siteSettings.key, key));
    if (existing.length > 0) {
      const [updated] = await db.update(siteSettings)
        .set({ value, updatedAt: new Date(), updatedBy })
        .where(eq(siteSettings.key, key))
        .returning();
      return updated;
    }
    const [created] = await db.insert(siteSettings).values({ key, value, updatedBy }).returning();
    return created;
  }

  // Business Insights
  async getBusinessInsights(businessId: number): Promise<BusinessInsight[]> {
    return db.select().from(businessInsights)
      .where(eq(businessInsights.businessId, businessId))
      .orderBy(desc(businessInsights.createdAt));
  }

  async getUnreadInsightsCount(businessId: number): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(businessInsights)
      .where(and(eq(businessInsights.businessId, businessId), eq(businessInsights.isRead, false)));
    return result[0]?.count || 0;
  }

  async createBusinessInsight(insight: InsertBusinessInsight): Promise<BusinessInsight> {
    const [created] = await db.insert(businessInsights).values(insight).returning();
    return created;
  }

  async markInsightRead(id: number): Promise<void> {
    await db.update(businessInsights).set({ isRead: true }).where(eq(businessInsights.id, id));
  }

  async markInsightActioned(id: number): Promise<void> {
    await db.update(businessInsights).set({ isActioned: true }).where(eq(businessInsights.id, id));
  }

  // Reviews by business (for AI analysis)
  async getReviewsByBusiness(businessId: number): Promise<Review[]> {
    return db.select().from(reviews)
      .where(eq(reviews.businessId, businessId))
      .orderBy(desc(reviews.createdAt));
  }

  // Author Bonuses
  async getAuthorBonuses(authorId: number): Promise<(AuthorBonus & { business: Business })[]> {
    const bonuses = await db.select().from(authorBonuses)
      .where(eq(authorBonuses.authorId, authorId))
      .orderBy(desc(authorBonuses.createdAt));
    
    const result = [];
    for (const bonus of bonuses) {
      const [business] = await db.select().from(businesses).where(eq(businesses.id, bonus.businessId));
      if (business) {
        result.push({ ...bonus, business });
      }
    }
    return result;
  }

  async createAuthorBonus(bonus: InsertAuthorBonus): Promise<AuthorBonus> {
    const [created] = await db.insert(authorBonuses).values(bonus).returning();
    return created;
  }

  async redeemAuthorBonus(id: number): Promise<void> {
    await db.update(authorBonuses)
      .set({ isRedeemed: true, redeemedAt: new Date() })
      .where(eq(authorBonuses.id, id));
  }

  // Reputation Trends
  async getReputationTrends(businessId: number, days: number = 30): Promise<ReputationTrend[]> {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    
    return db.select().from(reputationTrends)
      .where(and(
        eq(reputationTrends.businessId, businessId),
        gte(reputationTrends.date, cutoff)
      ))
      .orderBy(asc(reputationTrends.date));
  }

  async createReputationTrend(trend: InsertReputationTrend): Promise<ReputationTrend> {
    const [created] = await db.insert(reputationTrends).values(trend).returning();
    return created;
  }

  // Update author level based on reviews count
  async updateAuthorLevel(authorId: number): Promise<Author | undefined> {
    const [author] = await db.select().from(authors).where(eq(authors.id, authorId));
    if (!author) return undefined;
    
    let newLevel: "novice" | "expert" | "insider" | "elite" = "novice";
    if (author.reviewsCount >= 100) newLevel = "elite";
    else if (author.reviewsCount >= 50) newLevel = "insider";
    else if (author.reviewsCount >= 10) newLevel = "expert";
    
    if (author.level !== newLevel) {
      const [updated] = await db.update(authors)
        .set({ level: newLevel })
        .where(eq(authors.id, authorId))
        .returning();
      return updated;
    }
    return author;
  }

  // Business Claims - for claiming ownership of a business
  async getBusinessClaims(status?: string): Promise<(BusinessClaim & { business?: Business; user?: User })[]> {
    const conditions = [];
    if (status) conditions.push(eq(businessClaims.status, status as "pending" | "approved" | "rejected"));
    
    const claims = await db.select().from(businessClaims)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(businessClaims.createdAt));
    
    const result: (BusinessClaim & { business?: Business; user?: User })[] = [];
    for (const claim of claims) {
      const [business] = await db.select().from(businesses).where(eq(businesses.id, claim.businessId));
      const [user] = await db.select().from(users).where(eq(users.id, claim.userId));
      result.push({ ...claim, business, user });
    }
    return result;
  }

  async getBusinessClaim(id: number): Promise<BusinessClaim | undefined> {
    const [claim] = await db.select().from(businessClaims).where(eq(businessClaims.id, id));
    return claim;
  }

  async getBusinessClaimsByUser(userId: string): Promise<(BusinessClaim & { business?: Business })[]> {
    const claims = await db.select().from(businessClaims)
      .where(eq(businessClaims.userId, userId))
      .orderBy(desc(businessClaims.createdAt));
    
    const result: (BusinessClaim & { business?: Business })[] = [];
    for (const claim of claims) {
      const [business] = await db.select().from(businesses).where(eq(businesses.id, claim.businessId));
      result.push({ ...claim, business });
    }
    return result;
  }

  async getBusinessClaimByBusinessAndUser(businessId: number, userId: string): Promise<BusinessClaim | undefined> {
    const [claim] = await db.select().from(businessClaims)
      .where(and(
        eq(businessClaims.businessId, businessId),
        eq(businessClaims.userId, userId)
      ));
    return claim;
  }

  async createBusinessClaim(claim: InsertBusinessClaim): Promise<BusinessClaim> {
    const [created] = await db.insert(businessClaims).values(claim).returning();
    return created;
  }

  async updateBusinessClaim(id: number, data: Partial<BusinessClaim>): Promise<BusinessClaim> {
    const [updated] = await db.update(businessClaims)
      .set(data)
      .where(eq(businessClaims.id, id))
      .returning();
    return updated;
  }

  async approveBusinessClaim(id: number, adminUserId: string): Promise<BusinessClaim> {
    const [claim] = await db.select().from(businessClaims).where(eq(businessClaims.id, id));
    if (!claim) throw new Error("Claim not found");
    
    // Update the claim status
    const [updatedClaim] = await db.update(businessClaims)
      .set({ 
        status: "approved", 
        reviewedBy: adminUserId, 
        reviewedAt: new Date() 
      })
      .where(eq(businessClaims.id, id))
      .returning();
    
    // Transfer ownership of the business to the claiming user
    await db.update(businesses)
      .set({ ownerId: claim.userId })
      .where(eq(businesses.id, claim.businessId));
    
    return updatedClaim;
  }

  async rejectBusinessClaim(id: number, adminUserId: string, adminNotes?: string): Promise<BusinessClaim> {
    const [updated] = await db.update(businessClaims)
      .set({ 
        status: "rejected", 
        reviewedBy: adminUserId, 
        reviewedAt: new Date(),
        adminNotes: adminNotes || null
      })
      .where(eq(businessClaims.id, id))
      .returning();
    return updated;
  }

  async getPendingClaimsCount(): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)::int` })
      .from(businessClaims)
      .where(eq(businessClaims.status, "pending"));
    return result[0]?.count || 0;
  }
}

export const storage = new DatabaseStorage();
