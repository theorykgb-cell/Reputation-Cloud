import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { useCities, useUpdateUserPreferences, useUserPreferences } from '@/hooks/use-cities';
import { useAuth } from '@/hooks/use-auth';
import type { City } from '@shared/schema';

interface CityContextType {
  selectedCityId: number | null;
  selectedCity: City | null;
  setSelectedCity: (cityId: number | null) => void;
  cities: City[];
  isLoading: boolean;
}

const CityContext = createContext<CityContextType | null>(null);

const CITY_STORAGE_KEY = 'wikick_selected_city';

export function CityProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { data: cities = [], isLoading: citiesLoading } = useCities();
  const { data: userPreferences, isLoading: prefsLoading } = useUserPreferences();
  const updatePreferences = useUpdateUserPreferences();
  
  const [selectedCityId, setSelectedCityId] = useState<number | null>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(CITY_STORAGE_KEY);
      return stored ? Number(stored) : null;
    }
    return null;
  });

  useEffect(() => {
    if (user && userPreferences?.cityId && !selectedCityId) {
      setSelectedCityId(userPreferences.cityId);
      localStorage.setItem(CITY_STORAGE_KEY, String(userPreferences.cityId));
    }
  }, [user, userPreferences?.cityId]);

  const setSelectedCity = useCallback((cityId: number | null) => {
    setSelectedCityId(cityId);
    
    if (cityId !== null) {
      localStorage.setItem(CITY_STORAGE_KEY, String(cityId));
    } else {
      localStorage.removeItem(CITY_STORAGE_KEY);
    }
    
    if (user) {
      updatePreferences.mutate(cityId);
    }
  }, [user, updatePreferences]);

  const selectedCity = selectedCityId 
    ? cities.find(c => c.id === selectedCityId) || null 
    : null;

  return (
    <CityContext.Provider value={{
      selectedCityId,
      selectedCity,
      setSelectedCity,
      cities,
      isLoading: citiesLoading || (!!user && prefsLoading),
    }}>
      {children}
    </CityContext.Provider>
  );
}

export function useSelectedCity() {
  const context = useContext(CityContext);
  if (!context) {
    throw new Error('useSelectedCity must be used within CityProvider');
  }
  return context;
}
