import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { City, UserPreferences } from "@shared/schema";

export function useCities(search?: string, federalDistrict?: string) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (federalDistrict) params.set('federalDistrict', federalDistrict);
  const queryString = params.toString();
  
  return useQuery<City[]>({
    queryKey: ['/api/cities', search, federalDistrict],
    queryFn: async () => {
      const res = await fetch(`/api/cities${queryString ? `?${queryString}` : ''}`);
      if (!res.ok) throw new Error('Failed to fetch cities');
      return res.json();
    },
  });
}

export function useFederalDistricts() {
  return useQuery<string[]>({
    queryKey: ['/api/cities/districts'],
  });
}

export function useCity(id: number | null) {
  return useQuery<City>({
    queryKey: ['/api/cities', id],
    enabled: !!id,
  });
}

interface UserPreferencesWithCity extends UserPreferences {
  city?: City;
}

export function useUserPreferences() {
  return useQuery<UserPreferencesWithCity>({
    queryKey: ['/api/users/me/preferences'],
  });
}

export function useUpdateUserPreferences() {
  return useMutation({
    mutationFn: async (cityId: number | null) => {
      const res = await apiRequest('PATCH', '/api/users/me/preferences', { cityId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users/me/preferences'] });
    },
  });
}

export function useUserCity() {
  const { data: preferences } = useUserPreferences();
  const { data: cities } = useCities();
  
  if (!preferences?.cityId || !cities) return { data: null };
  
  const city = cities.find(c => c.id === preferences.cityId);
  return { data: city || null };
}
