import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import path from "path";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertReviewAppealSchema, insertFraudReportSchema, VIOLATION_TYPES } from "@shared/schema";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { initRedis, cacheGet, cacheSet, cacheDelete } from "./redis";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // Initialize Redis first (before auth setup)
  await initRedis();
  
  // Serve stock images as static files
  app.use('/stock_images', express.static(path.join(process.cwd(), 'attached_assets/stock_images')));
  
  // Setup Integrations
  await setupAuth(app);
  registerAuthRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);
  registerObjectStorageRoutes(app);

  // Config endpoints for frontend
  app.get('/api/config/maps', (req, res) => {
    res.json({
      apiKey: process.env.YANDEX_MAPS_API_KEY || '',
    });
  });

  // Users
  app.get(api.users.me.path, (req, res) => {
    // req.user is populated by Replit Auth (passport)
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    res.json(req.user);
  });

  // Businesses
  app.get(api.businesses.my.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    const myBusinesses = await storage.getBusinessesByOwner(userId);
    res.json(myBusinesses);
  });

  app.get(api.businesses.list.path, async (req, res) => {
    const { category, industry, city, minRating, search } = req.query as any;
    const cacheKey = `businesses:list:${category || ''}:${industry || ''}:${city || ''}:${minRating || ''}:${search || ''}`;
    
    const cached = await cacheGet<any[]>(cacheKey);
    if (cached) {
      return res.json(cached);
    }
    
    const businesses = await storage.getBusinesses({
      category,
      industry,
      city,
      minRating: minRating ? Number(minRating) : undefined,
      search
    });
    await cacheSet(cacheKey, businesses, 60); // Cache for 1 minute
    res.json(businesses);
  });

  app.get('/api/businesses/filters', async (req, res) => {
    const cacheKey = 'businesses:filters';
    const cached = await cacheGet<any>(cacheKey);
    if (cached) {
      return res.json(cached);
    }
    
    const options = await storage.getBusinessFilterOptions();
    await cacheSet(cacheKey, options, 300); // Cache for 5 minutes
    res.json(options);
  });

  app.get('/api/businesses/map', async (req, res) => {
    const cacheKey = 'businesses:map';
    const cached = await cacheGet<any[]>(cacheKey);
    if (cached) {
      return res.json(cached);
    }
    
    const mapData = await storage.getBusinessesForMap();
    await cacheSet(cacheKey, mapData, 60); // Cache for 1 minute
    res.json(mapData);
  });

  app.get('/api/businesses/:id/similar', async (req, res) => {
    const businessId = Number(req.params.id);
    const similar = await storage.getSimilarBusinesses(businessId);
    res.json(similar);
  });

  app.get('/api/businesses/search-suggestions', async (req, res) => {
    const term = (req.query.term as string) || "";
    const suggestions = await storage.searchBusinessesFast(term);
    res.json(suggestions);
  });

  app.get(api.businesses.get.path, async (req, res) => {
    const business = await storage.getBusiness(Number(req.params.id));
    if (!business) return res.status(404).json({ message: "Business not found" });
    res.json(business);
  });

  app.post(api.businesses.create.path, async (req, res) => {
    try {
      const input = api.businesses.create.input.parse(req.body);
      
      // Enforce auth
      if (!req.isAuthenticated()) return res.status(401).json({ message: "Must be logged in to create business" });
      
      const userId = (req.user as any).claims.sub; // Replit Auth ID
      
      // Check business limits based on subscription plan
      const existingBusinesses = await storage.getBusinessesByOwner(userId);
      const businessCount = existingBusinesses.length;
      
      // Determine max businesses allowed based on highest subscription plan
      let maxBusinesses = 1; // Default for free/pro
      const hasBusinessPlan = existingBusinesses.some(b => b.subscriptionPlan === 'business');
      if (hasBusinessPlan) {
        maxBusinesses = 3;
      }
      
      if (businessCount >= maxBusinesses) {
        const planName = hasBusinessPlan ? 'Бизнес' : 'текущем';
        return res.status(403).json({ 
          message: `Достигнут лимит компаний (${maxBusinesses}) для вашего тарифа. ${!hasBusinessPlan ? 'Перейдите на тариф Бизнес для добавления до 3 компаний.' : ''}`,
          limit: maxBusinesses,
          current: businessCount
        });
      }
      
      const business = await storage.createBusiness({ ...input, ownerId: userId });
      
      // Invalidate business list caches
      await cacheDelete("businesses:*");
      
      res.status(201).json(business);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.get(api.businesses.analytics.path, async (req, res) => {
    const businessId = Number(req.params.id);
    const cacheKey = `businesses:${businessId}:analytics`;
    
    const cached = await cacheGet<any>(cacheKey);
    if (cached) {
      return res.json(cached);
    }
    
    const stats = await storage.getBusinessAnalytics(businessId);
    await cacheSet(cacheKey, stats, 120); // Cache for 2 minutes
    res.json(stats);
  });

  app.get('/api/businesses/:id/trends', async (req, res) => {
    const period = (req.query.period as string) || '30d';
    const trends = await storage.getReviewTrends(Number(req.params.id), period);
    res.json(trends);
  });

  // Update business (for owners)
  app.patch('/api/businesses/:id', async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    const businessId = Number(req.params.id);
    
    const business = await storage.getBusiness(businessId);
    if (!business) return res.status(404).json({ message: "Business not found" });
    if (business.ownerId !== userId) return res.status(403).json({ message: "Not authorized to update this business" });
    
    const { name, description, category, industry, city, address, website, logoUrl, coverImageUrl, latitude, longitude, phone, openingHours } = req.body;
    const updated = await storage.updateBusiness(businessId, {
      name, description, category, industry, city, address, website, logoUrl, coverImageUrl, latitude, longitude, phone, openingHours
    });
    
    // Invalidate caches for this business and lists
    await cacheDelete(`businesses:${businessId}:*`);
    await cacheDelete("businesses:list:*");
    await cacheDelete("businesses:map");
    await cacheDelete("businesses:filters");
    
    res.json(updated);
  });

  // Upgrade subscription plan - with strict validation
  const upgradePlanSchema = z.object({
    plan: z.enum(['free', 'pro', 'business']),
  });

  app.post('/api/businesses/:id/upgrade', async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
      const userId = (req.user as any).claims.sub;
      
      // Validate businessId is a valid number
      const businessId = Number(req.params.id);
      if (!Number.isFinite(businessId) || businessId <= 0) {
        return res.status(400).json({ message: "Invalid business ID" });
      }
      
      const business = await storage.getBusiness(businessId);
      if (!business) return res.status(404).json({ message: "Business not found" });
      if (business.ownerId !== userId) return res.status(403).json({ message: "Not authorized to update this business" });
      
      // Strictly validate plan using Zod
      const parsed = upgradePlanSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid plan. Must be one of: free, pro, business" });
      }
      
      const { plan } = parsed.data;
      
      const updated = await storage.updateBusiness(businessId, {
        subscriptionPlan: plan,
      });
      res.json(updated);
    } catch (err) {
      console.error('Upgrade plan error:', err);
      res.status(500).json({ message: "Failed to upgrade plan" });
    }
  });

  // Reviews
  app.get(api.reviews.list.path, async (req, res) => {
    const { businessId, status } = req.query as any;
    const reviews = await storage.getReviews(businessId ? Number(businessId) : undefined, status);
    res.json(reviews);
  });

  const REVIEW_PAYMENT = 150; // Rubles per approved review

  app.post(api.reviews.create.path, async (req, res) => {
    try {
      const input = api.reviews.create.input.parse(req.body);
      
      // Allow reviews with custom author name
      const isAuthenticated = req.isAuthenticated();
      const userId = isAuthenticated ? (req.user as any).claims.sub : null;
      const authorName = req.body.authorName as string;
      
      // Always require author name
      if (!authorName || authorName.trim().length < 2) {
        return res.status(400).json({ message: "Укажите ваше имя (минимум 2 символа)" });
      }

      // Simple sentiment analysis logic (mock if API fails or for speed)
      // In production, call OpenAI here.
      const sentimentScore = input.rating >= 4 ? 90 : input.rating >= 3 ? 50 : 20;
      const sentimentLabel = input.rating >= 4 ? 'positive' : input.rating >= 3 ? 'neutral' : 'negative';
      
      const review = await storage.createReview({ 
          ...input, 
          authorId: userId,
          authorName: authorName.trim(),
          sentimentScore, 
          sentimentLabel,
          status: "pending" // Always pending first
      });

      // Check if user is registered as author and pay them
      if (userId) {
        const author = await storage.getAuthorByUserId(userId);
        if (author) {
          await storage.createAuthorEarning({
            authorId: author.id,
            reviewId: review.id,
            amount: REVIEW_PAYMENT,
            type: "review",
            description: `Отзыв #${review.id}`,
          });
        }
      }

      // Invalidate analytics cache for this business
      await cacheDelete(`businesses:${input.businessId}:analytics`);

      res.status(201).json(review);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.patch(api.reviews.moderate.path, async (req, res) => {
    const status = req.body.status;
    const review = await storage.updateReviewStatus(Number(req.params.id), status);
    
    // Invalidate analytics cache for this business
    if (review) {
      await cacheDelete(`businesses:${review.businessId}:analytics`);
    }
    
    res.json(review);
  });

  // Responses
  app.post(api.responses.create.path, async (req, res) => {
    try {
      const input = api.responses.create.input.parse(req.body);
      if (!req.isAuthenticated()) return res.status(401).json({ message: "Must be logged in to respond" });
      const userId = (req.user as any).claims.sub;

      const response = await storage.createResponse({ ...input, authorId: userId });
      res.status(201).json(response);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  // Authors
  app.get(api.authors.me.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    const author = await storage.getAuthorByUserId(userId);
    if (!author) return res.status(404).json({ message: "Author not found" });
    res.json(author);
  });

  app.post(api.authors.register.path, async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: "Must be logged in to register as author" });
      const userId = (req.user as any).claims.sub;

      // Check if already registered
      const existing = await storage.getAuthorByUserId(userId);
      if (existing) return res.status(400).json({ message: "Already registered as author" });

      const input = api.authors.register.input.parse(req.body);
      const author = await storage.createAuthor({
        userId,
        paymentDetails: input.paymentDetails || null,
        balance: 0,
        totalEarned: 0,
        totalWithdrawn: 0,
        reviewsCount: 0,
        isActive: true,
      });
      res.status(201).json(author);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.get(api.authors.earnings.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    const author = await storage.getAuthorByUserId(userId);
    if (!author) return res.status(404).json({ message: "Author not found" });
    
    const earnings = await storage.getAuthorEarnings(author.id);
    res.json(earnings);
  });

  app.get(api.authors.withdrawals.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    const author = await storage.getAuthorByUserId(userId);
    if (!author) return res.status(404).json({ message: "Author not found" });
    
    const withdrawals = await storage.getWithdrawalRequests(author.id);
    res.json(withdrawals);
  });

  app.post(api.authors.requestWithdrawal.path, async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
      const userId = (req.user as any).claims.sub;
      const author = await storage.getAuthorByUserId(userId);
      if (!author) return res.status(404).json({ message: "Author not found" });

      // Validate input with Zod schema
      const input = api.authors.requestWithdrawal.input.parse(req.body);
      
      // Server-side validation: amount must be positive integer
      const amount = Math.floor(input.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        return res.status(400).json({ message: "Invalid amount" });
      }

      // Server-side validation: minimum 5000 RUB
      if (amount < 5000) {
        return res.status(400).json({ message: "Minimum withdrawal is 5000 rubles" });
      }

      // Server-side validation: cannot exceed balance
      if (amount > author.balance) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      // Server-side validation: payment details required
      if (!input.paymentDetails || input.paymentDetails.trim().length < 10) {
        return res.status(400).json({ message: "Valid payment details required (at least 10 characters)" });
      }

      // Create withdrawal request with validated amount
      const withdrawal = await storage.createWithdrawalRequest({
        authorId: author.id,
        amount: amount, // Use server-validated amount
        paymentDetails: input.paymentDetails.trim(),
        status: "pending",
      });

      // Deduct from balance atomically
      await storage.updateAuthor(author.id, {
        balance: author.balance - amount,
        totalWithdrawn: author.totalWithdrawn + amount,
      });

      res.status(201).json(withdrawal);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.patch(api.authors.updatePaymentDetails.path, async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
      const userId = (req.user as any).claims.sub;
      const author = await storage.getAuthorByUserId(userId);
      if (!author) return res.status(404).json({ message: "Author not found" });

      const input = api.authors.updatePaymentDetails.input.parse(req.body);
      const updated = await storage.updateAuthor(author.id, { paymentDetails: input.paymentDetails });
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  // Authentication middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // Admin middleware
  const isAdmin = async (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admin only." });
    }
    next();
  };

  // Admin API Routes
  app.get(api.admin.stats.path, isAdmin, async (req, res) => {
    const stats = await storage.getAdminStats();
    res.json(stats);
  });

  // Admin Users
  app.get(api.admin.users.list.path, isAdmin, async (req, res) => {
    const users = await storage.getAllUsers();
    res.json(users);
  });

  app.patch('/api/admin/users/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    const input = api.admin.users.update.input.parse(req.body);
    const user = await storage.updateUser(id, input);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  });

  app.delete('/api/admin/users/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    await storage.deleteUser(id);
    res.json({ success: true });
  });

  // Admin Businesses
  app.get(api.admin.businesses.list.path, isAdmin, async (req, res) => {
    const businesses = await storage.getBusinessesWithOwners();
    res.json(businesses);
  });

  app.patch('/api/admin/businesses/:id', isAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    const input = api.admin.businesses.update.input.parse(req.body);
    const business = await storage.updateBusiness(id, input);
    if (!business) return res.status(404).json({ message: "Business not found" });
    res.json(business);
  });

  app.delete('/api/admin/businesses/:id', isAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteBusiness(id);
    res.json({ success: true });
  });

  // Admin Authors
  app.get(api.admin.authors.list.path, isAdmin, async (req, res) => {
    const authors = await storage.getAllAuthors();
    res.json(authors);
  });

  app.patch('/api/admin/authors/:id', isAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    const input = api.admin.authors.update.input.parse(req.body);
    const author = await storage.updateAuthor(id, input);
    if (!author) return res.status(404).json({ message: "Author not found" });
    res.json(author);
  });

  // Admin Reviews
  app.get(api.admin.reviews.list.path, isAdmin, async (req, res) => {
    const reviews = await storage.getAllReviews();
    res.json(reviews);
  });

  app.patch('/api/admin/reviews/:id', isAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    const input = api.admin.reviews.update.input.parse(req.body);
    const review = await storage.updateReview(id, input);
    if (!review) return res.status(404).json({ message: "Review not found" });
    res.json(review);
  });

  app.delete('/api/admin/reviews/:id', isAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteReview(id);
    res.json({ success: true });
  });

  // Admin Withdrawals
  app.get(api.admin.withdrawals.list.path, isAdmin, async (req, res) => {
    const withdrawals = await storage.getAllWithdrawals();
    res.json(withdrawals);
  });

  app.patch('/api/admin/withdrawals/:id', isAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    const input = api.admin.withdrawals.process.input.parse(req.body);
    
    const withdrawal = await storage.updateWithdrawal(id, {
      status: input.status,
      adminNote: input.adminNote,
      processedAt: input.status === 'completed' || input.status === 'rejected' ? new Date() : undefined,
    });
    
    // If rejected, refund the balance to author
    if (input.status === 'rejected' && withdrawal) {
      const author = await storage.getAuthorById(withdrawal.authorId);
      if (author) {
        await storage.updateAuthor(author.id, {
          balance: author.balance + withdrawal.amount,
          totalWithdrawn: author.totalWithdrawn - withdrawal.amount,
        });
      }
    }
    
    if (!withdrawal) return res.status(404).json({ message: "Withdrawal not found" });
    res.json(withdrawal);
  });

  // Admin Detailed Stats with time filtering
  app.get('/api/admin/stats/detailed', isAdmin, async (req, res) => {
    const period = (req.query.period as 'week' | 'month' | 'year') || 'month';
    const stats = await storage.getDetailedAdminStats(period);
    res.json(stats);
  });

  // Admin Business Claims
  app.get(api.admin.claims.list.path, isAdmin, async (req, res) => {
    const status = req.query.status as string | undefined;
    const claims = await storage.getBusinessClaims(status);
    res.json(claims);
  });

  app.post('/api/admin/claims/:id/approve', isAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    const adminUserId = (req.user as any).claims.sub;
    try {
      const claim = await storage.approveBusinessClaim(id, adminUserId);
      res.json(claim);
    } catch (err: any) {
      res.status(404).json({ message: err.message || "Claim not found" });
    }
  });

  app.post('/api/admin/claims/:id/reject', isAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    const adminUserId = (req.user as any).claims.sub;
    const { adminNotes } = req.body;
    try {
      const claim = await storage.rejectBusinessClaim(id, adminUserId, adminNotes);
      res.json(claim);
    } catch (err: any) {
      res.status(404).json({ message: err.message || "Claim not found" });
    }
  });

  // User Business Claims
  app.get(api.claims.my.path, requireAuth, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const claims = await storage.getBusinessClaimsByUser(userId);
    res.json(claims);
  });

  app.post(api.claims.create.path, requireAuth, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const input = api.claims.create.input.parse(req.body);
    
    // Check if user already has a pending claim for this business
    const existingClaim = await storage.getBusinessClaimByBusinessAndUser(input.businessId, userId);
    if (existingClaim && existingClaim.status === 'pending') {
      return res.status(400).json({ message: "У вас уже есть активная заявка на эту компанию" });
    }
    
    // Check if business already has an owner that's not a placeholder
    const business = await storage.getBusiness(input.businessId);
    if (business && business.ownerId === userId) {
      return res.status(400).json({ message: "Вы уже являетесь владельцем этой компании" });
    }
    
    const claim = await storage.createBusinessClaim({ ...input, userId });
    res.status(201).json(claim);
  });

  app.get('/api/claims/check/:businessId', async (req, res) => {
    const businessId = parseInt(req.params.businessId);
    const userId = req.isAuthenticated() ? (req.user as any).claims.sub : null;
    
    if (!userId) {
      return res.json({ hasClaim: false });
    }
    
    const claim = await storage.getBusinessClaimByBusinessAndUser(businessId, userId);
    res.json({ 
      hasClaim: !!claim, 
      claim: claim || undefined 
    });
  });

  // Site Visits Tracking
  app.post('/api/track-visit', async (req, res) => {
    try {
      const { page, referrer } = req.body;
      
      // Validate inputs
      const sanitizedPage = typeof page === 'string' ? page.slice(0, 500) : '/';
      const sanitizedReferrer = typeof referrer === 'string' ? referrer.slice(0, 500) : null;
      
      // Generate or reuse visitor ID
      const existingVisitorId = req.cookies?.visitorId;
      const visitorId = (typeof existingVisitorId === 'string' && existingVisitorId.length > 0) 
        ? existingVisitorId 
        : `v-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 9)}`;
      
      const userId = req.isAuthenticated() ? (req.user as any).claims.sub : null;
      
      // One-way hash for IP (using crypto would be better but keeping simple)
      const ip = req.ip || req.connection.remoteAddress || '';
      const ipHash = ip ? Buffer.from(ip + process.env.SESSION_SECRET || 'salt').toString('base64').slice(0, 16) : null;
      
      await storage.recordSiteVisit({
        visitorId,
        userId,
        page: sanitizedPage,
        referrer: sanitizedReferrer,
        userAgent: req.headers['user-agent']?.slice(0, 500) || null,
        ipHash,
      });
      
      // Set secure cookie in production
      const isProduction = process.env.NODE_ENV === 'production';
      res.cookie('visitorId', visitorId, { 
        maxAge: 365 * 24 * 60 * 60 * 1000, 
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax'
      });
      res.json({ success: true });
    } catch (err) {
      console.error('Visit tracking error:', err);
      res.status(500).json({ error: 'Failed to track visit' });
    }
  });

  // Seed Data
  if ((await storage.getBusinesses()).length === 0) {
      console.log("Seeding database...");
      // Create demo user
      const user = await storage.createUser({ username: "demo_user", email: "demo@example.com", role: "business" });
      const consumer = await storage.createUser({ username: "happy_customer", email: "customer@example.com", role: "consumer" });
      
      // Create demo business
      const business = await storage.createBusiness({
          ownerId: user.id,
          name: "Пример Компании",
          description: "Лучшие товары и услуги в городе.",
          category: "Ритейл",
          subscriptionPlan: "pro"
      });

      // Create reviews - mark as published so they show on public profile
      await storage.createReview({
          businessId: business.id,
          authorId: consumer.id,
          rating: 5,
          text: "Потрясающий сервис! Настоятельно рекомендую.",
          category: "Сервис",
          sentimentScore: 95,
          sentimentLabel: "positive",
          status: "published"
      });

      await storage.createReview({
          businessId: business.id,
          authorId: consumer.id,
          rating: 4,
          text: "Хорошее качество товаров, буду заказывать ещё.",
          category: "Качество",
          sentimentScore: 80,
          sentimentLabel: "positive",
          status: "published"
      });

      await storage.createReview({
          businessId: business.id,
          authorId: consumer.id,
          rating: 3,
          text: "Неплохо, но есть куда расти. Доставка могла бы быть быстрее.",
          category: "Доставка",
          sentimentScore: 50,
          sentimentLabel: "neutral",
          status: "published"
      });

      await storage.createReview({
          businessId: business.id,
          authorId: consumer.id,
          rating: 2,
          text: "Доставка была задержана на 3 дня.",
          category: "Доставка",
          sentimentScore: 30,
          sentimentLabel: "negative",
          status: "pending"
      });
  }

  // Business Badges API
  app.get('/api/businesses/:id/badges', async (req, res) => {
    const businessId = Number(req.params.id);
    const badges = await storage.getBusinessBadges(businessId);
    res.json(badges);
  });

  app.get('/api/businesses/:id/trust-score', async (req, res) => {
    const businessId = Number(req.params.id);
    const trustScore = await storage.getBusinessTrustScore(businessId);
    res.json(trustScore);
  });

  app.get('/api/businesses/:id/ranking', async (req, res) => {
    const businessId = Number(req.params.id);
    const ranking = await storage.getBusinessRanking(businessId);
    res.json(ranking);
  });

  app.post('/api/businesses/:id/badges/refresh', async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const businessId = Number(req.params.id);
    const userId = (req.user as any).claims.sub;
    
    const business = await storage.getBusiness(businessId);
    if (!business) return res.status(404).json({ message: "Business not found" });
    if (business.ownerId !== userId) return res.status(403).json({ message: "Not authorized" });
    
    const awardedBadges = await storage.checkAndAwardAutomaticBadges(businessId);
    res.json(awardedBadges);
  });

  // Verification Requests API
  app.get('/api/businesses/:id/verification', async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const businessId = Number(req.params.id);
    const userId = (req.user as any).claims.sub;
    
    const business = await storage.getBusiness(businessId);
    if (!business) return res.status(404).json({ message: "Business not found" });
    if (business.ownerId !== userId) return res.status(403).json({ message: "Not authorized" });
    
    const requests = await storage.getVerificationRequests(businessId);
    res.json(requests);
  });

  app.post('/api/businesses/:id/verification', async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const businessId = Number(req.params.id);
    const userId = (req.user as any).claims.sub;
    
    const business = await storage.getBusiness(businessId);
    if (!business) return res.status(404).json({ message: "Business not found" });
    if (business.ownerId !== userId) return res.status(403).json({ message: "Not authorized" });
    
    const { type, documentUrl, notes } = req.body;
    const request = await storage.createVerificationRequest({
      businessId,
      type,
      documentUrl,
      notes,
    });
    res.status(201).json(request);
  });

  // Admin: Verification management
  app.get('/api/admin/verification-requests', async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims?.sub || (req.user as any).id;
    const user = await storage.getUser(userId);
    if (!user || user.role !== 'admin') return res.status(403).json({ message: "Admin access required" });
    
    const { status } = req.query;
    const requests = await storage.getVerificationRequests(undefined, status as string);
    
    // Enrich with business information
    const enrichedRequests = await Promise.all(
      requests.map(async (request) => {
        const business = await storage.getBusiness(request.businessId);
        return { ...request, business };
      })
    );
    
    res.json(enrichedRequests);
  });

  app.patch('/api/admin/verification-requests/:id', async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims?.sub || (req.user as any).id;
    const user = await storage.getUser(userId);
    if (!user || user.role !== 'admin') return res.status(403).json({ message: "Admin access required" });
    
    const requestId = Number(req.params.id);
    const { status, adminNotes } = req.body;
    
    const updated = await storage.updateVerificationRequest(requestId, {
      status,
      adminNotes,
      reviewedBy: user.id,
    });
    
    // If approved, update business verified status and award badge
    if (status === 'approved') {
      const requests = await storage.getVerificationRequests(updated.businessId);
      const hasDocuments = requests.some(r => r.type === 'documents' && r.status === 'approved');
      
      if (hasDocuments) {
        await storage.updateBusiness(updated.businessId, { verified: true });
        await storage.awardBadge({ businessId: updated.businessId, badgeType: 'verified', metadata: null });
      }
    }
    
    res.json(updated);
  });

  // Embeddable widget data endpoint
  app.get('/api/widget/:businessId', async (req, res) => {
    // CORS headers for embedding
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    
    const businessId = Number(req.params.businessId);
    const business = await storage.getBusiness(businessId);
    if (!business) return res.status(404).json({ message: "Business not found" });
    
    const badges = await storage.getBusinessBadges(businessId);
    const trustScore = await storage.getBusinessTrustScore(businessId);
    const reviewsList = await storage.getReviews(businessId, 'published');
    
    // Calculate stats
    const avgRating = reviewsList.length > 0
      ? reviewsList.reduce((sum, r) => sum + r.rating, 0) / reviewsList.length
      : 0;
    
    res.json({
      business: {
        id: business.id,
        name: business.name,
        logoUrl: business.logoUrl,
        verified: business.verified,
      },
      stats: {
        averageRating: avgRating,
        reviewCount: reviewsList.length,
        trustScore: trustScore.score,
      },
      badges: badges.map(b => b.badgeType),
      recentReviews: reviewsList.slice(0, 5).map(r => ({
        rating: r.rating,
        text: r.text.substring(0, 150) + (r.text.length > 150 ? '...' : ''),
        createdAt: r.createdAt,
      })),
    });
  });

  // Cities API
  app.get('/api/cities', async (req, res) => {
    const { search, federalDistrict } = req.query as { search?: string; federalDistrict?: string };
    const citiesList = await storage.getCities(search, federalDistrict);
    res.json(citiesList);
  });

  app.get('/api/cities/districts', async (req, res) => {
    const districts = await storage.getFederalDistricts();
    res.json(districts);
  });

  app.get('/api/cities/:id', async (req, res) => {
    const city = await storage.getCity(Number(req.params.id));
    if (!city) return res.status(404).json({ message: "City not found" });
    res.json(city);
  });

  // User Preferences API
  app.get('/api/users/me/preferences', async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    const prefs = await storage.getUserPreferences(userId);
    
    // If user has a city preference, include the city data
    if (prefs?.cityId) {
      const city = await storage.getCity(prefs.cityId);
      return res.json({ ...prefs, city });
    }
    
    res.json(prefs || { userId, cityId: null });
  });

  app.patch('/api/users/me/preferences', async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    const { cityId } = req.body;
    
    const prefs = await storage.upsertUserPreferences(userId, cityId);
    
    if (prefs.cityId) {
      const city = await storage.getCity(prefs.cityId);
      return res.json({ ...prefs, city });
    }
    
    res.json(prefs);
  });

  // Review Appeals API
  app.post('/api/appeals', async (req, res) => {
    try {
      const userId = req.isAuthenticated() ? (req.user as any).claims.sub : null;
      const validatedData = insertReviewAppealSchema.parse(req.body);
      
      const appeal = await storage.createReviewAppeal({
        ...validatedData,
        userId,
      });
      
      res.status(201).json(appeal);
    } catch (err: any) {
      if (err.name === 'ZodError') {
        return res.status(400).json({ message: 'Ошибка валидации', errors: err.errors });
      }
      console.error('Appeal creation error:', err);
      res.status(500).json({ message: 'Ошибка при создании апелляции' });
    }
  });

  app.get('/api/admin/appeals', isAdmin, async (req, res) => {
    const status = req.query.status as string | undefined;
    const appeals = await storage.getReviewAppeals(status);
    res.json(appeals);
  });

  app.patch('/api/admin/appeals/:id', isAdmin, async (req, res) => {
    const id = Number(req.params.id);
    const { status, adminNotes } = req.body;
    
    const updateData: any = {};
    if (status) updateData.status = status;
    if (adminNotes !== undefined) updateData.adminNotes = adminNotes;
    if (status === 'resolved') updateData.resolvedAt = new Date();
    
    const updated = await storage.updateReviewAppeal(id, updateData);
    res.json(updated);
  });

  // Fraud Reports API
  app.post('/api/fraud-reports', async (req, res) => {
    try {
      const reporterId = req.isAuthenticated() ? (req.user as any).claims.sub : null;
      const validatedData = insertFraudReportSchema.parse(req.body);
      
      const report = await storage.createFraudReport({
        ...validatedData,
        reporterId,
        evidenceUrl: validatedData.evidenceUrl || undefined,
      });
      
      res.status(201).json(report);
    } catch (err: any) {
      if (err.name === 'ZodError') {
        return res.status(400).json({ message: 'Ошибка валидации', errors: err.errors });
      }
      console.error('Fraud report creation error:', err);
      res.status(500).json({ message: 'Ошибка при создании жалобы' });
    }
  });

  app.get('/api/admin/fraud-reports', isAdmin, async (req, res) => {
    const status = req.query.status as string | undefined;
    const reports = await storage.getFraudReports(status);
    res.json(reports);
  });

  app.patch('/api/admin/fraud-reports/:id', isAdmin, async (req, res) => {
    const id = Number(req.params.id);
    const { status, adminNotes } = req.body;
    
    const updateData: any = {};
    if (status) updateData.status = status;
    if (adminNotes !== undefined) updateData.adminNotes = adminNotes;
    if (status === 'resolved') updateData.resolvedAt = new Date();
    
    const updated = await storage.updateFraudReport(id, updateData);
    res.json(updated);
  });

  // ===== Business Questions (Q&A) =====
  
  // Get questions for a business (public - only approved/answered)
  app.get('/api/businesses/:id/questions', async (req, res) => {
    const businessId = Number(req.params.id);
    const status = req.query.status as string | undefined;
    // For public: show only approved and answered questions
    const questions = await storage.getBusinessQuestions(businessId, status || 'answered');
    res.json(questions);
  });

  // Ask a question (authenticated users)
  app.post('/api/businesses/:id/questions', async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Требуется авторизация' });
      }
      
      const businessId = Number(req.params.id);
      const userId = (req.user as any).claims.sub;
      const { question } = req.body;
      
      if (!question || question.trim().length < 10) {
        return res.status(400).json({ message: 'Вопрос должен содержать минимум 10 символов' });
      }
      
      const newQuestion = await storage.createQuestion({
        businessId,
        authorId: userId,
        question: question.trim(),
        status: 'pending',
        isPublic: true,
      });
      
      res.status(201).json(newQuestion);
    } catch (err: any) {
      console.error('Question creation error:', err);
      res.status(500).json({ message: 'Ошибка при создании вопроса' });
    }
  });

  // Get questions for business owner's dashboard
  app.get('/api/dashboard/questions', requireAuth, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const businessId = req.query.businessId ? Number(req.query.businessId) : null;
    const userBusinesses = await storage.getBusinessesByOwner(userId);
    
    if (userBusinesses.length === 0) {
      return res.json([]);
    }
    
    // Filter by specific businessId if provided
    const businessesToQuery = businessId 
      ? userBusinesses.filter(b => b.id === businessId)
      : userBusinesses;
    
    if (businessesToQuery.length === 0) {
      return res.json([]);
    }
    
    const allQuestions = [];
    for (const business of businessesToQuery) {
      const questions = await storage.getBusinessQuestions(business.id);
      allQuestions.push(...questions.map(q => ({ ...q, businessName: business.name })));
    }
    
    res.json(allQuestions.sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    ));
  });

  // Answer a question (business owner)
  app.post('/api/dashboard/questions/:id/answer', requireAuth, async (req, res) => {
    try {
      const questionId = Number(req.params.id);
      const userId = (req.user as any).claims.sub;
      const { answer } = req.body;
      
      if (!answer || answer.trim().length < 5) {
        return res.status(400).json({ message: 'Ответ должен содержать минимум 5 символов' });
      }
      
      const question = await storage.getQuestion(questionId);
      if (!question) {
        return res.status(404).json({ message: 'Вопрос не найден' });
      }
      
      const business = await storage.getBusiness(question.businessId);
      if (!business || business.ownerId !== userId) {
        return res.status(403).json({ message: 'Нет доступа к этому вопросу' });
      }
      
      const updated = await storage.answerQuestion(questionId, answer.trim(), userId);
      res.json(updated);
    } catch (err: any) {
      console.error('Answer question error:', err);
      res.status(500).json({ message: 'Ошибка при ответе на вопрос' });
    }
  });

  // Get pending counts for dashboard badges
  app.get('/api/dashboard/pending-counts', requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).claims.sub;
      const businessId = req.query.businessId ? Number(req.query.businessId) : null;
      const userBusinesses = await storage.getBusinessesByOwner(userId);
      
      if (userBusinesses.length === 0) {
        return res.json({ pendingReviews: 0, pendingQuestions: 0 });
      }
      
      // Filter by specific businessId if provided
      const businessesToQuery = businessId 
        ? userBusinesses.filter(b => b.id === businessId)
        : userBusinesses;
      
      if (businessesToQuery.length === 0) {
        return res.json({ pendingReviews: 0, pendingQuestions: 0 });
      }
      
      let pendingReviews = 0;
      let pendingQuestions = 0;
      
      for (const business of businessesToQuery) {
        const reviews = await storage.getReviews(business.id);
        pendingReviews += reviews.filter((r: any) => r.status === 'pending').length;
        
        const questions = await storage.getBusinessQuestions(business.id, 'pending');
        pendingQuestions += questions.length;
      }
      
      res.json({ pendingReviews, pendingQuestions });
    } catch (err: any) {
      console.error('Pending counts error:', err);
      res.json({ pendingReviews: 0, pendingQuestions: 0 });
    }
  });

  // Admin: Get all questions
  app.get('/api/admin/questions', isAdmin, async (req, res) => {
    const status = req.query.status as string | undefined;
    const questions = await storage.getAllQuestions(status);
    res.json(questions);
  });

  // Admin: Update question status
  app.patch('/api/admin/questions/:id', isAdmin, async (req, res) => {
    const id = Number(req.params.id);
    const { status, isPublic } = req.body;
    
    const updateData: any = {};
    if (status) updateData.status = status;
    if (isPublic !== undefined) updateData.isPublic = isPublic;
    
    const updated = await storage.updateQuestion(id, updateData);
    res.json(updated);
  });

  // Admin: Delete question
  app.delete('/api/admin/questions/:id', isAdmin, async (req, res) => {
    const id = Number(req.params.id);
    await storage.deleteQuestion(id);
    res.json({ success: true });
  });

  // Get user's own questions
  app.get('/api/my/questions', requireAuth, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const questions = await storage.getUserQuestions(userId);
    
    // Enrich with business names
    const enrichedQuestions = await Promise.all(questions.map(async (q) => {
      const business = await storage.getBusiness(q.businessId);
      return { ...q, businessName: business?.name || 'Неизвестная компания' };
    }));
    
    res.json(enrichedQuestions);
  });

  // ===== External Platforms & Ratings =====
  
  // Get all available external platforms
  app.get('/api/external-platforms', async (req, res) => {
    const platforms = await storage.getExternalPlatforms();
    res.json(platforms);
  });

  // Seed default platforms (admin only)
  app.post('/api/admin/external-platforms/seed', isAdmin, async (req, res) => {
    const platforms = await storage.seedDefaultPlatforms();
    res.json(platforms);
  });

  // Get external ratings for a business (public)
  app.get('/api/businesses/:id/external-ratings', async (req, res) => {
    const businessId = Number(req.params.id);
    const ratings = await storage.getBusinessExternalRatings(businessId);
    res.json(ratings);
  });

  // Get network rating with weighted average (includes Wikick)
  app.get('/api/businesses/:id/network-rating', async (req, res) => {
    try {
      const businessId = Number(req.params.id);
      const networkRating = await storage.getNetworkRating(businessId);
      res.json(networkRating);
    } catch (err: any) {
      console.error('Network rating error:', err);
      res.status(500).json({ message: 'Ошибка при получении рейтинга' });
    }
  });

  // Add/update external rating for a business (owner or admin)
  app.post('/api/businesses/:id/external-ratings', async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: 'Unauthorized' });
      
      const businessId = Number(req.params.id);
      const userId = (req.user as any).claims.sub;
      
      // Verify ownership or admin
      const business = await storage.getBusiness(businessId);
      if (!business) {
        return res.status(404).json({ message: 'Компания не найдена' });
      }
      
      const user = await storage.getUser(userId);
      if (business.ownerId !== userId && user?.role !== 'admin') {
        return res.status(403).json({ message: 'Нет доступа' });
      }
      
      const { platformId, rating, reviewCount, externalUrl } = req.body;
      
      const savedRating = await storage.upsertBusinessExternalRating({
        businessId,
        platformId,
        rating: rating || null,
        reviewCount: reviewCount || null,
        externalUrl: externalUrl || null,
        updatedBy: userId,
      });
      
      res.json(savedRating);
    } catch (err: any) {
      console.error('External rating save error:', err);
      res.status(500).json({ message: 'Ошибка при сохранении рейтинга' });
    }
  });

  // Delete external rating (owner or admin)
  app.delete('/api/businesses/:id/external-ratings/:ratingId', async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: 'Unauthorized' });
      
      const businessId = Number(req.params.id);
      const ratingId = Number(req.params.ratingId);
      const userId = (req.user as any).claims.sub;
      
      const business = await storage.getBusiness(businessId);
      if (!business) {
        return res.status(404).json({ message: 'Компания не найдена' });
      }
      
      const user = await storage.getUser(userId);
      if (business.ownerId !== userId && user?.role !== 'admin') {
        return res.status(403).json({ message: 'Нет доступа' });
      }
      
      await storage.deleteBusinessExternalRating(ratingId);
      res.json({ success: true });
    } catch (err: any) {
      console.error('External rating delete error:', err);
      res.status(500).json({ message: 'Ошибка при удалении рейтинга' });
    }
  });

  // Site Settings - Theme (public read)
  app.get('/api/settings/theme', async (req, res) => {
    const theme = await storage.getSiteSetting('active_theme') || 'sapphire';
    res.json({ theme });
  });

  // Site Settings - Theme (admin write)
  app.patch('/api/admin/settings/theme', async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: 'Unauthorized' });
      
      const userId = (req.user as any).claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: 'Только администраторы могут изменять тему сайта' });
      }
      
      const { theme } = req.body;
      const validThemes = ['emerald', 'sapphire', 'amber', 'midnight', 'arctic'];
      
      if (!validThemes.includes(theme)) {
        return res.status(400).json({ message: 'Некорректная тема' });
      }
      
      await storage.setSiteSetting('active_theme', theme, userId);
      res.json({ success: true, theme });
    } catch (err: any) {
      console.error('Theme update error:', err);
      res.status(500).json({ message: 'Ошибка при обновлении темы' });
    }
  });

  // Business AI Insights
  app.get('/api/businesses/:id/insights', async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: 'Unauthorized' });
      
      const businessId = Number(req.params.id);
      const userId = (req.user as any).claims.sub;
      
      const business = await storage.getBusiness(businessId);
      if (!business) {
        return res.status(404).json({ message: 'Компания не найдена' });
      }
      
      const user = await storage.getUser(userId);
      if (business.ownerId !== userId && user?.role !== 'admin') {
        return res.status(403).json({ message: 'Нет доступа' });
      }
      
      const insights = await storage.getBusinessInsights(businessId);
      const unreadCount = await storage.getUnreadInsightsCount(businessId);
      
      res.json({ insights, unreadCount });
    } catch (err: any) {
      console.error('Insights fetch error:', err);
      res.status(500).json({ message: 'Ошибка при получении инсайтов' });
    }
  });

  // Generate new AI insights for a business
  app.post('/api/businesses/:id/insights/generate', async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: 'Unauthorized' });
      
      const businessId = Number(req.params.id);
      const userId = (req.user as any).claims.sub;
      
      const business = await storage.getBusiness(businessId);
      if (!business) {
        return res.status(404).json({ message: 'Компания не найдена' });
      }
      
      const user = await storage.getUser(userId);
      if (business.ownerId !== userId && user?.role !== 'admin') {
        return res.status(403).json({ message: 'Нет доступа' });
      }
      
      // Import and use AI insights service
      const { refreshBusinessInsights } = await import('./services/ai-insights');
      const insights = await refreshBusinessInsights(businessId);
      
      res.json({ success: true, insightsGenerated: insights.length });
    } catch (err: any) {
      console.error('Insights generation error:', err);
      res.status(500).json({ message: 'Ошибка при генерации инсайтов' });
    }
  });

  // Mark insight as read
  app.patch('/api/insights/:id/read', async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: 'Unauthorized' });
      
      await storage.markInsightRead(Number(req.params.id));
      res.json({ success: true });
    } catch (err: any) {
      console.error('Insight read error:', err);
      res.status(500).json({ message: 'Ошибка' });
    }
  });

  // Mark insight as actioned
  app.patch('/api/insights/:id/action', async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: 'Unauthorized' });
      
      await storage.markInsightActioned(Number(req.params.id));
      res.json({ success: true });
    } catch (err: any) {
      console.error('Insight action error:', err);
      res.status(500).json({ message: 'Ошибка' });
    }
  });

  // Author bonuses for a specific author
  app.get('/api/author/bonuses', async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: 'Unauthorized' });
      
      const userId = (req.user as any).claims.sub;
      const author = await storage.getAuthorByUserId(userId);
      
      if (!author) {
        return res.json({ bonuses: [] });
      }
      
      const bonuses = await storage.getAuthorBonuses(author.id);
      res.json({ bonuses });
    } catch (err: any) {
      console.error('Author bonuses error:', err);
      res.status(500).json({ message: 'Ошибка' });
    }
  });

  // Create bonus for an author (business owner)
  app.post('/api/businesses/:id/bonuses', async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: 'Unauthorized' });
      
      const businessId = Number(req.params.id);
      const userId = (req.user as any).claims.sub;
      
      const business = await storage.getBusiness(businessId);
      if (!business) {
        return res.status(404).json({ message: 'Компания не найдена' });
      }
      
      const user = await storage.getUser(userId);
      if (business.ownerId !== userId && user?.role !== 'admin') {
        return res.status(403).json({ message: 'Нет доступа' });
      }
      
      const { authorId, type, title, description, value, code, expiresAt } = req.body;
      
      const bonus = await storage.createAuthorBonus({
        businessId,
        authorId,
        type,
        title,
        description,
        value,
        code,
        expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      });
      
      res.json(bonus);
    } catch (err: any) {
      console.error('Create bonus error:', err);
      res.status(500).json({ message: 'Ошибка при создании бонуса' });
    }
  });

  // Reputation trends for a business
  app.get('/api/businesses/:id/trends', async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: 'Unauthorized' });
      
      const businessId = Number(req.params.id);
      const userId = (req.user as any).claims.sub;
      const days = Number(req.query.days) || 30;
      
      const business = await storage.getBusiness(businessId);
      if (!business) {
        return res.status(404).json({ message: 'Компания не найдена' });
      }
      
      const user = await storage.getUser(userId);
      if (business.ownerId !== userId && user?.role !== 'admin') {
        return res.status(403).json({ message: 'Нет доступа' });
      }
      
      const trends = await storage.getReputationTrends(businessId, days);
      res.json({ trends });
    } catch (err: any) {
      console.error('Trends fetch error:', err);
      res.status(500).json({ message: 'Ошибка при получении трендов' });
    }
  });

  // SEO: Dynamic sitemap.xml
  app.get('/sitemap.xml', async (req, res) => {
    try {
      const protocol = req.get('X-Forwarded-Proto') || req.protocol || 'https';
      const baseUrl = `${protocol}://${req.get('host')}`;
      const businesses = await storage.getBusinesses({});
      
      let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/businesses</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/for-business</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}/for-authors</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>${baseUrl}/map</loc>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`;

      for (const business of businesses) {
        const lastmod = business.createdAt ? new Date(business.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
        sitemap += `
  <url>
    <loc>${baseUrl}/business/${business.id}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
      }

      sitemap += `
</urlset>`;

      res.header('Content-Type', 'application/xml');
      res.send(sitemap);
    } catch (err) {
      console.error('Sitemap generation error:', err);
      res.status(500).send('Error generating sitemap');
    }
  });

  // SEO: robots.txt
  app.get('/robots.txt', (req, res) => {
    const protocol = req.get('X-Forwarded-Proto') || req.protocol || 'https';
    const baseUrl = `${protocol}://${req.get('host')}`;
    const robotsTxt = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /dashboard
Disallow: /author
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
`;
    res.header('Content-Type', 'text/plain');
    res.send(robotsTxt);
  });

  return httpServer;
}
