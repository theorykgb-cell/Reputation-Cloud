import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // Setup Integrations
  await setupAuth(app);
  registerAuthRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);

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
    const { category, search } = req.query as any;
    const businesses = await storage.getBusinesses(category, search);
    res.json(businesses);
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
      const business = await storage.createBusiness({ ...input, ownerId: userId });
      res.status(201).json(business);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.get(api.businesses.analytics.path, async (req, res) => {
    const stats = await storage.getBusinessAnalytics(Number(req.params.id));
    res.json(stats);
  });

  // Reviews
  app.get(api.reviews.list.path, async (req, res) => {
    const { businessId, status } = req.query as any;
    const reviews = await storage.getReviews(businessId ? Number(businessId) : undefined, status);
    res.json(reviews);
  });

  app.post(api.reviews.create.path, async (req, res) => {
    try {
      const input = api.reviews.create.input.parse(req.body);
      
      if (!req.isAuthenticated()) return res.status(401).json({ message: "Must be logged in to review" });
      const userId = (req.user as any).claims.sub;

      // Simple sentiment analysis logic (mock if API fails or for speed)
      // In production, call OpenAI here.
      const sentimentScore = input.rating >= 4 ? 90 : input.rating >= 3 ? 50 : 20;
      const sentimentLabel = input.rating >= 4 ? 'positive' : input.rating >= 3 ? 'neutral' : 'negative';
      
      const review = await storage.createReview({ 
          ...input, 
          authorId: userId,
          sentimentScore, 
          sentimentLabel,
          status: "pending" // Always pending first
      });
      res.status(201).json(review);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.patch(api.reviews.moderate.path, async (req, res) => {
    const status = req.body.status;
    const review = await storage.updateReviewStatus(Number(req.params.id), status);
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

  return httpServer;
}
