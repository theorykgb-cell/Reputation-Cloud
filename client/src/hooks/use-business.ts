import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type ClientInsertBusiness, type Business } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export interface BusinessFilters {
  category?: string;
  industry?: string;
  city?: string;
  minRating?: number;
  search?: string;
}

export function useBusinesses(filters?: BusinessFilters) {
  const queryParams = new URLSearchParams();
  if (filters?.category) queryParams.append("category", filters.category);
  if (filters?.industry) queryParams.append("industry", filters.industry);
  if (filters?.city) queryParams.append("city", filters.city);
  if (filters?.minRating) queryParams.append("minRating", String(filters.minRating));
  if (filters?.search) queryParams.append("search", filters.search);

  const queryString = queryParams.toString();
  const path = `${api.businesses.list.path}${queryString ? `?${queryString}` : ""}`;

  return useQuery({
    queryKey: [api.businesses.list.path, filters],
    queryFn: async () => {
      const res = await fetch(path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch businesses");
      return api.businesses.list.responses[200].parse(await res.json());
    },
  });
}

export function useBusinessFilterOptions() {
  return useQuery<{ categories: string[]; industries: string[]; cities: string[] }>({
    queryKey: ["/api/businesses/filters"],
    queryFn: async () => {
      const res = await fetch("/api/businesses/filters", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch filter options");
      return res.json();
    },
  });
}

export function useBusiness(id: number) {
  return useQuery({
    queryKey: [api.businesses.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.businesses.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch business");
      return api.businesses.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateBusiness() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: ClientInsertBusiness) => {
      const res = await fetch(api.businesses.create.path, {
        method: api.businesses.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create business");
      }
      return api.businesses.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.businesses.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.businesses.my.path] });
      toast({ title: "Успех", description: "Бизнес успешно создан" });
    },
    onError: (error: Error) => {
      toast({ title: "Ошибка", description: error.message, variant: "destructive" });
    },
  });
}

export function useBusinessAnalytics(id: number) {
  return useQuery({
    queryKey: [api.businesses.analytics.path, id],
    queryFn: async () => {
      const url = buildUrl(api.businesses.analytics.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch analytics");
      return api.businesses.analytics.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useMyBusinesses() {
  return useQuery<Business[]>({
    queryKey: [api.businesses.my.path],
    queryFn: async () => {
      const res = await fetch(api.businesses.my.path, { credentials: "include" });
      if (res.status === 401) {
        return [];
      }
      if (!res.ok) throw new Error("Failed to fetch businesses");
      return res.json();
    },
  });
}

export interface BusinessSuggestion {
  id: number;
  name: string;
  category: string;
  logoUrl: string | null;
  averageRating: number;
  reviewCount: number;
}

export function useBusinessSuggestions(term: string, enabled: boolean = true) {
  return useQuery<BusinessSuggestion[]>({
    queryKey: ["/api/businesses/search-suggestions", term],
    queryFn: async () => {
      if (!term || term.trim().length === 0) return [];
      const res = await fetch(`/api/businesses/search-suggestions?term=${encodeURIComponent(term)}`, { 
        credentials: "include" 
      });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: enabled && term.length > 0,
    staleTime: 30000,
    placeholderData: (prev) => prev,
  });
}

export interface ReviewTrendsData {
  reviewVolume: { date: string; reviews: number; cumulative: number; avgRating: number }[];
  sentimentTrends: { date: string; positive: number; neutral: number; negative: number }[];
  ratingDistribution: { rating: number; count: number }[];
  summary: { totalReviews: number; averageRating: number; positivePercent: number };
}

export function useReviewTrends(businessId: number, period: string = '30d') {
  return useQuery<ReviewTrendsData>({
    queryKey: ['/api/businesses/trends', businessId, period],
    queryFn: async () => {
      const res = await fetch(`/api/businesses/${businessId}/trends?period=${period}`, {
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to fetch trends");
      return res.json();
    },
    enabled: !!businessId && businessId > 0,
  });
}

export interface SimilarBusiness extends Business {
  averageRating: number;
  reviewCount: number;
}

export function useSimilarBusinesses(businessId: number) {
  return useQuery<SimilarBusiness[]>({
    queryKey: ['/api/businesses/similar', businessId],
    queryFn: async () => {
      const res = await fetch(`/api/businesses/${businessId}/similar`, {
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to fetch similar businesses");
      return res.json();
    },
    enabled: !!businessId && businessId > 0,
  });
}

export interface BusinessRanking {
  position: number;
  total: number;
  category: string;
  city: string | null;
}

export function useBusinessRanking(businessId: number) {
  return useQuery<BusinessRanking | null>({
    queryKey: ['/api/businesses/ranking', businessId],
    queryFn: async () => {
      const res = await fetch(`/api/businesses/${businessId}/ranking`, {
        credentials: "include"
      });
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!businessId && businessId > 0,
  });
}
