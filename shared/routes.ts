import { z } from 'zod';
import { insertBusinessSchema, clientInsertBusinessSchema, insertReviewSchema, insertResponseSchema, insertWithdrawalRequestSchema, insertBusinessClaimSchema, users, businesses, reviews, responses, authors, authorEarnings, withdrawalRequests, businessClaims } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
};

export const api = {
  users: {
    me: {
      method: 'GET' as const,
      path: '/api/users/me',
      responses: { 200: z.custom<typeof users.$inferSelect>(), 401: errorSchemas.unauthorized },
    },
  },
  businesses: {
    list: {
      method: 'GET' as const,
      path: '/api/businesses',
      input: z.object({ category: z.string().optional(), search: z.string().optional() }).optional(),
      responses: { 200: z.array(z.custom<typeof businesses.$inferSelect>()) },
    },
    my: {
      method: 'GET' as const,
      path: '/api/businesses/my',
      responses: { 200: z.array(z.custom<typeof businesses.$inferSelect>()), 401: errorSchemas.unauthorized },
    },
    get: {
      method: 'GET' as const,
      path: '/api/businesses/:id',
      responses: { 200: z.custom<typeof businesses.$inferSelect>(), 404: errorSchemas.notFound },
    },
    create: {
      method: 'POST' as const,
      path: '/api/businesses',
      input: clientInsertBusinessSchema,
      responses: { 201: z.custom<typeof businesses.$inferSelect>(), 400: errorSchemas.validation },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/businesses/:id',
      input: insertBusinessSchema.partial(),
      responses: { 200: z.custom<typeof businesses.$inferSelect>(), 404: errorSchemas.notFound },
    },
    analytics: {
        method: 'GET' as const,
        path: '/api/businesses/:id/analytics',
        responses: { 200: z.object({ nps: z.number(), averageRating: z.number(), totalReviews: z.number(), sentimentBreakdown: z.record(z.number()) }) }
    }
  },
  reviews: {
    list: {
      method: 'GET' as const,
      path: '/api/reviews',
      input: z.object({ businessId: z.number().optional(), status: z.enum(["pending", "published", "flagged"]).optional() }).optional(),
      responses: { 200: z.array(z.custom<typeof reviews.$inferSelect & { author: { username: string }, responses: typeof responses.$inferSelect[] }>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/reviews',
      input: insertReviewSchema,
      responses: { 201: z.custom<typeof reviews.$inferSelect>(), 400: errorSchemas.validation },
    },
    moderate: {
        method: 'PATCH' as const,
        path: '/api/reviews/:id/moderate',
        input: z.object({ status: z.enum(["pending", "published", "flagged"]) }),
        responses: { 200: z.custom<typeof reviews.$inferSelect>() }
    }
  },
  responses: {
    create: {
      method: 'POST' as const,
      path: '/api/responses',
      input: insertResponseSchema,
      responses: { 201: z.custom<typeof responses.$inferSelect>(), 400: errorSchemas.validation },
    },
  },
  authors: {
    me: {
      method: 'GET' as const,
      path: '/api/authors/me',
      responses: { 200: z.custom<typeof authors.$inferSelect>(), 401: errorSchemas.unauthorized, 404: errorSchemas.notFound },
    },
    register: {
      method: 'POST' as const,
      path: '/api/authors/register',
      input: z.object({ paymentDetails: z.string().optional() }),
      responses: { 201: z.custom<typeof authors.$inferSelect>(), 400: errorSchemas.validation },
    },
    earnings: {
      method: 'GET' as const,
      path: '/api/authors/earnings',
      responses: { 200: z.array(z.custom<typeof authorEarnings.$inferSelect>()), 401: errorSchemas.unauthorized },
    },
    withdrawals: {
      method: 'GET' as const,
      path: '/api/authors/withdrawals',
      responses: { 200: z.array(z.custom<typeof withdrawalRequests.$inferSelect>()), 401: errorSchemas.unauthorized },
    },
    requestWithdrawal: {
      method: 'POST' as const,
      path: '/api/authors/withdraw',
      input: z.object({ amount: z.number().min(5000), paymentDetails: z.string() }),
      responses: { 201: z.custom<typeof withdrawalRequests.$inferSelect>(), 400: errorSchemas.validation },
    },
    updatePaymentDetails: {
      method: 'PATCH' as const,
      path: '/api/authors/payment-details',
      input: z.object({ paymentDetails: z.string() }),
      responses: { 200: z.custom<typeof authors.$inferSelect>(), 401: errorSchemas.unauthorized },
    },
  },
  admin: {
    stats: {
      method: 'GET' as const,
      path: '/api/admin/stats',
      responses: { 200: z.object({ 
        totalUsers: z.number(), 
        totalBusinesses: z.number(), 
        totalReviews: z.number(), 
        totalAuthors: z.number(),
        pendingWithdrawals: z.number(),
        totalPaidOut: z.number(),
      }), 401: errorSchemas.unauthorized },
    },
    users: {
      list: {
        method: 'GET' as const,
        path: '/api/admin/users',
        responses: { 200: z.array(z.custom<typeof users.$inferSelect>()), 401: errorSchemas.unauthorized },
      },
      update: {
        method: 'PATCH' as const,
        path: '/api/admin/users/:id',
        input: z.object({ role: z.enum(['user', 'admin']).optional(), firstName: z.string().optional(), lastName: z.string().optional() }),
        responses: { 200: z.custom<typeof users.$inferSelect>(), 401: errorSchemas.unauthorized, 404: errorSchemas.notFound },
      },
      delete: {
        method: 'DELETE' as const,
        path: '/api/admin/users/:id',
        responses: { 200: z.object({ success: z.boolean() }), 401: errorSchemas.unauthorized },
      },
    },
    businesses: {
      list: {
        method: 'GET' as const,
        path: '/api/admin/businesses',
        responses: { 200: z.array(z.custom<typeof businesses.$inferSelect & { owner?: typeof users.$inferSelect }>()), 401: errorSchemas.unauthorized },
      },
      update: {
        method: 'PATCH' as const,
        path: '/api/admin/businesses/:id',
        input: z.object({ 
          name: z.string().optional(), 
          description: z.string().optional(),
          category: z.string().optional(),
          address: z.string().optional(),
          website: z.string().optional(),
          phone: z.string().optional(),
          openingHours: z.string().optional(),
          latitude: z.number().nullable().optional(),
          longitude: z.number().nullable().optional(),
          verified: z.boolean().optional(), 
          subscriptionPlan: z.enum(['free', 'pro', 'business']).optional(),
          trustScoreOverride: z.number().min(0).max(100).nullable().optional(),
        }),
        responses: { 200: z.custom<typeof businesses.$inferSelect>(), 401: errorSchemas.unauthorized, 404: errorSchemas.notFound },
      },
      delete: {
        method: 'DELETE' as const,
        path: '/api/admin/businesses/:id',
        responses: { 200: z.object({ success: z.boolean() }), 401: errorSchemas.unauthorized },
      },
    },
    authors: {
      list: {
        method: 'GET' as const,
        path: '/api/admin/authors',
        responses: { 200: z.array(z.custom<typeof authors.$inferSelect & { user?: typeof users.$inferSelect }>()), 401: errorSchemas.unauthorized },
      },
      update: {
        method: 'PATCH' as const,
        path: '/api/admin/authors/:id',
        input: z.object({ balance: z.number().optional(), isActive: z.boolean().optional() }),
        responses: { 200: z.custom<typeof authors.$inferSelect>(), 401: errorSchemas.unauthorized, 404: errorSchemas.notFound },
      },
    },
    reviews: {
      list: {
        method: 'GET' as const,
        path: '/api/admin/reviews',
        responses: { 200: z.array(z.custom<typeof reviews.$inferSelect & { business?: typeof businesses.$inferSelect }>()), 401: errorSchemas.unauthorized },
      },
      update: {
        method: 'PATCH' as const,
        path: '/api/admin/reviews/:id',
        input: z.object({ 
          status: z.enum(['pending', 'published', 'flagged']).optional(), 
          text: z.string().optional(),
          rating: z.number().min(1).max(5).optional(),
          category: z.string().optional(),
          sentimentLabel: z.enum(['positive', 'neutral', 'negative']).optional(),
          sentimentScore: z.number().min(0).max(100).optional(),
          createdAt: z.string().optional(),
        }),
        responses: { 200: z.custom<typeof reviews.$inferSelect>(), 401: errorSchemas.unauthorized, 404: errorSchemas.notFound },
      },
      delete: {
        method: 'DELETE' as const,
        path: '/api/admin/reviews/:id',
        responses: { 200: z.object({ success: z.boolean() }), 401: errorSchemas.unauthorized },
      },
    },
    withdrawals: {
      list: {
        method: 'GET' as const,
        path: '/api/admin/withdrawals',
        responses: { 200: z.array(z.custom<typeof withdrawalRequests.$inferSelect & { author?: typeof authors.$inferSelect }>()), 401: errorSchemas.unauthorized },
      },
      process: {
        method: 'PATCH' as const,
        path: '/api/admin/withdrawals/:id',
        input: z.object({ status: z.enum(['pending', 'processing', 'completed', 'rejected']), adminNote: z.string().optional() }),
        responses: { 200: z.custom<typeof withdrawalRequests.$inferSelect>(), 401: errorSchemas.unauthorized, 404: errorSchemas.notFound },
      },
    },
    claims: {
      list: {
        method: 'GET' as const,
        path: '/api/admin/claims',
        input: z.object({ status: z.enum(['pending', 'approved', 'rejected']).optional() }).optional(),
        responses: { 200: z.array(z.custom<typeof businessClaims.$inferSelect & { business?: typeof businesses.$inferSelect; user?: typeof users.$inferSelect }>()), 401: errorSchemas.unauthorized },
      },
      approve: {
        method: 'POST' as const,
        path: '/api/admin/claims/:id/approve',
        responses: { 200: z.custom<typeof businessClaims.$inferSelect>(), 401: errorSchemas.unauthorized, 404: errorSchemas.notFound },
      },
      reject: {
        method: 'POST' as const,
        path: '/api/admin/claims/:id/reject',
        input: z.object({ adminNotes: z.string().optional() }),
        responses: { 200: z.custom<typeof businessClaims.$inferSelect>(), 401: errorSchemas.unauthorized, 404: errorSchemas.notFound },
      },
    },
  },
  claims: {
    my: {
      method: 'GET' as const,
      path: '/api/claims/my',
      responses: { 200: z.array(z.custom<typeof businessClaims.$inferSelect & { business?: typeof businesses.$inferSelect }>()), 401: errorSchemas.unauthorized },
    },
    create: {
      method: 'POST' as const,
      path: '/api/claims',
      input: insertBusinessClaimSchema,
      responses: { 201: z.custom<typeof businessClaims.$inferSelect>(), 400: errorSchemas.validation, 401: errorSchemas.unauthorized },
    },
    check: {
      method: 'GET' as const,
      path: '/api/claims/check/:businessId',
      responses: { 200: z.object({ hasClaim: z.boolean(), claim: z.custom<typeof businessClaims.$inferSelect>().optional() }) },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
