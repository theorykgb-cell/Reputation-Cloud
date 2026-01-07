import { useState, useMemo, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearch } from 'wouter';
import { motion } from 'framer-motion';
import { MapPin, Phone, Clock, Building2, ChevronRight, Search, Filter, Navigation as NavIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Navigation } from '@/components/Navigation';
import { YandexMap, YandexMapRef } from '@/components/YandexMap';
import { StarRating } from '@/components/StarRating';
import { useCities } from '@/hooks/use-cities';
import { useSelectedCity } from '@/contexts/CityContext';
import type { Business } from '@shared/schema';

interface MapBusiness extends Business {
  averageRating?: number;
  reviewCount?: number;
}

const russiaCenter: [number, number] = [55.7558, 37.6173];

function BusinessCard({ business, isSelected, onClick }: { 
  business: MapBusiness; 
  isSelected: boolean;
  onClick: () => void;
}) {
  const [showPhone, setShowPhone] = useState(false);
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      layout
      className={`p-4 rounded-lg transition-all duration-300 ${isSelected ? 'bg-primary/10 ring-2 ring-primary shadow-lg' : 'bg-background/80'}`}
    >
      <div className="flex items-start gap-3">
        {business.logoUrl ? (
          <img 
            src={business.logoUrl} 
            alt="" 
            className="w-14 h-14 rounded-lg object-cover shrink-0"
          />
        ) : (
          <div className="w-14 h-14 rounded-lg bg-muted flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6 text-muted-foreground" />
          </div>
        )}
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-sm leading-tight truncate">{business.name}</h3>
            <div className="flex items-center gap-1.5 shrink-0">
              {business.subscriptionPlan === 'business' && (
                <Badge className="text-xs bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">Премиум</Badge>
              )}
              {business.verified && (
                <Badge variant="secondary" className="text-xs">Проверено</Badge>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2 mt-1 text-sm">
            <StarRating rating={business.averageRating || 0} size="sm" showValue animated={false} />
            <span className="text-muted-foreground text-xs">
              {business.reviewCount || 0} отзывов
            </span>
          </div>
          
          {business.address && (
            <p className="text-xs text-muted-foreground mt-1 flex items-start gap-1">
              <MapPin className="w-3 h-3 shrink-0 mt-0.5" />
              <span className="truncate">{business.address}</span>
            </p>
          )}
        </div>
      </div>
      
      {/* Show expanded info when selected */}
      {isSelected && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-3 pt-3 border-t"
        >
          {business.description && (
            <p className="text-xs text-muted-foreground mb-3 line-clamp-3">
              {business.description}
            </p>
          )}
          
          {business.openingHours && (
            <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {business.openingHours}
            </p>
          )}
          
          <Link href={`/businesses/${business.id}`}>
            <Button variant="default" size="sm" className="w-full" data-testid={`link-business-selected-${business.id}`}>
              Перейти на страницу компании
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </motion.div>
      )}
      
      <div className="flex gap-2 mt-3">
        {business.phone && (
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={(e) => {
              e.stopPropagation();
              setShowPhone(!showPhone);
            }}
            data-testid={`button-show-phone-${business.id}`}
          >
            <Phone className="w-3.5 h-3.5 mr-1.5" />
            {showPhone ? business.phone : 'Показать'}
          </Button>
        )}
        
        <Button
          variant="default"
          size="sm"
          className="flex-1"
          onClick={onClick}
          data-testid={`button-center-map-${business.id}`}
        >
          <NavIcon className="w-3.5 h-3.5 mr-1.5" />
          На карте
        </Button>
      </div>
      
      {!isSelected && (
        <Link href={`/businesses/${business.id}`}>
          <Button variant="ghost" size="sm" className="w-full mt-2" data-testid={`link-business-${business.id}`}>
            Подробнее
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </Link>
      )}
    </motion.div>
  );
}

function MapControls({ 
  searchQuery, 
  setSearchQuery, 
  category, 
  setCategory,
  categories,
  cityId,
  setCityId,
}: {
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  category: string;
  setCategory: (v: string) => void;
  categories: string[];
  cityId: string;
  setCityId: (v: string) => void;
}) {
  const { data: cities } = useCities();
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute top-4 left-14 right-4 z-[50] flex flex-wrap gap-2"
    >
      <div className="relative flex-1 min-w-[200px] max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <Input
          placeholder="Поиск компании..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 bg-background/95 backdrop-blur-sm shadow-lg border-0"
          data-testid="input-map-search"
        />
      </div>
      
      <Select value={cityId} onValueChange={setCityId}>
        <SelectTrigger className="w-[180px] bg-background/95 backdrop-blur-sm shadow-lg border-0" data-testid="select-map-city">
          <MapPin className="w-4 h-4 mr-2" />
          <SelectValue placeholder="Город" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Все города</SelectItem>
          {cities?.map(city => (
            <SelectItem key={city.id} value={String(city.id)}>{city.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      
      <Select value={category} onValueChange={setCategory}>
        <SelectTrigger className="w-[180px] bg-background/95 backdrop-blur-sm shadow-lg border-0" data-testid="select-map-category">
          <Filter className="w-4 h-4 mr-2" />
          <SelectValue placeholder="Категория" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Все категории</SelectItem>
          {categories.map(cat => (
            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </motion.div>
  );
}

function BusinessList({ businesses, selectedId, onSelect }: { 
  businesses: MapBusiness[]; 
  selectedId: number | null;
  onSelect: (business: MapBusiness) => void;
}) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const selectedCardRef = useRef<HTMLDivElement>(null);
  
  // Sort businesses to put selected one at the top
  const sortedBusinesses = useMemo(() => {
    if (selectedId === null) return businesses;
    const selected = businesses.find(b => b.id === selectedId);
    const others = businesses.filter(b => b.id !== selectedId);
    return selected ? [selected, ...others] : businesses;
  }, [businesses, selectedId]);
  
  // Scroll to top when a business is selected
  useEffect(() => {
    if (selectedId !== null && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedId]);
  
  return (
    <div className="absolute bottom-4 left-4 right-4 z-[50] md:left-auto md:top-20 md:bottom-4 md:w-96">
      <Card className="bg-background/95 backdrop-blur-sm shadow-xl max-h-[300px] md:max-h-[calc(100vh-120px)] overflow-hidden flex flex-col">
        <div className="p-3 border-b flex items-center gap-2">
          <Building2 className="w-4 h-4 text-primary" />
          <span className="font-medium text-sm">Компании на карте</span>
          <Badge variant="secondary" className="ml-auto">{businesses.length}</Badge>
        </div>
        <div ref={scrollContainerRef} className="overflow-y-auto flex-1 p-2 space-y-2">
          {sortedBusinesses.map(business => (
            <div key={business.id} ref={selectedId === business.id ? selectedCardRef : null}>
              <BusinessCard
                business={business}
                isSelected={selectedId === business.id}
                onClick={() => onSelect(business)}
              />
            </div>
          ))}
          {businesses.length === 0 && (
            <div className="p-6 text-center text-muted-foreground text-sm">
              <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>Нет компаний с указанным местоположением</p>
              <p className="text-xs mt-1">Попробуйте изменить фильтры</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

export default function Map() {
  const searchParams = useSearch();
  const urlParams = new URLSearchParams(searchParams);
  const businessIdFromUrl = urlParams.get('business');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [cityId, setCityId] = useState('all');
  const [selectedBusinessId, setSelectedBusinessId] = useState<number | null>(
    businessIdFromUrl ? Number(businessIdFromUrl) : null
  );
  const [initialCenterDone, setInitialCenterDone] = useState(false);
  const mapRef = useRef<YandexMapRef>(null);
  
  const { selectedCity: globalSelectedCity, setSelectedCity: setGlobalCity, cities: allCities } = useSelectedCity();
  const { data: cities } = useCities();

  const { data: mapData, isLoading } = useQuery<{ businesses: MapBusiness[]; categories: string[] }>({
    queryKey: ['/api/businesses/map'],
  });
  
  useEffect(() => {
    if (!initialCenterDone && businessIdFromUrl && mapData?.businesses && mapRef.current) {
      const targetBusiness = mapData.businesses.find(b => b.id === Number(businessIdFromUrl));
      if (targetBusiness?.latitude && targetBusiness?.longitude) {
        setTimeout(() => {
          mapRef.current?.setCenter([targetBusiness.latitude!, targetBusiness.longitude!], 15);
        }, 500);
        setInitialCenterDone(true);
      }
    }
  }, [businessIdFromUrl, mapData?.businesses, initialCenterDone]);

  const selectedCity = useMemo(() => {
    if (cityId === 'all') return globalSelectedCity;
    return cities?.find(c => c.id === Number(cityId)) || globalSelectedCity;
  }, [cityId, cities, globalSelectedCity]);

  const mapCenter = useMemo((): [number, number] => {
    if (selectedCity) {
      return [selectedCity.latitude, selectedCity.longitude];
    }
    return russiaCenter;
  }, [selectedCity]);

  const mapZoom = useMemo(() => {
    if (selectedCity) return 12;
    return 5;
  }, [selectedCity]);
  
  useEffect(() => {
    if (globalSelectedCity && cityId === 'all') {
      setCityId(String(globalSelectedCity.id));
    }
  }, [globalSelectedCity]);

  const filteredBusinesses = useMemo(() => {
    if (!mapData?.businesses) return [];
    
    return mapData.businesses.filter(b => {
      if (!b.latitude || !b.longitude) return false;
      
      const matchesSearch = !searchQuery || 
        b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.address?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = category === 'all' || b.category === category;
      
      // Filter by selected city if one is selected
      let matchesCity = true;
      if (cityId !== 'all' && selectedCity) {
        // Check if business address contains city name or is within reasonable distance
        const cityName = selectedCity.name.toLowerCase();
        const addressMatch = b.address?.toLowerCase().includes(cityName) ?? false;
        const cityMatch = b.city?.toLowerCase().includes(cityName) ?? false;
        const distanceMatch = b.latitude != null && b.longitude != null && 
                              Math.abs(b.latitude - selectedCity.latitude) < 0.5 && 
                              Math.abs(b.longitude - selectedCity.longitude) < 0.5;
        matchesCity = addressMatch || cityMatch || distanceMatch;
      }
      
      return matchesSearch && matchesCategory && matchesCity;
    });
  }, [mapData?.businesses, searchQuery, category, cityId, selectedCity]);

  const markers = useMemo(() => {
    return filteredBusinesses.map(b => ({
      id: b.id,
      latitude: b.latitude!,
      longitude: b.longitude!,
      title: b.name,
      isPremium: b.subscriptionPlan === 'business',
    }));
  }, [filteredBusinesses]);

  const handleBusinessSelect = (business: MapBusiness) => {
    setSelectedBusinessId(business.id);
    if (business.latitude && business.longitude) {
      mapRef.current?.setCenter([business.latitude, business.longitude], 15);
    }
  };

  const handleMarkerClick = (marker: { id: number | string }) => {
    setSelectedBusinessId(Number(marker.id));
    const business = filteredBusinesses.find(b => b.id === marker.id);
    if (business?.latitude && business?.longitude) {
      mapRef.current?.setCenter([business.latitude, business.longitude], 15);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="relative h-[calc(100vh-64px)]">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : (
          <>
            <YandexMap
              ref={mapRef}
              center={mapCenter}
              zoom={mapZoom}
              markers={markers}
              onMarkerClick={handleMarkerClick}
              selectedMarkerId={selectedBusinessId}
              className="h-full w-full"
            />
            
            <MapControls
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              category={category}
              setCategory={setCategory}
              categories={mapData?.categories || []}
              cityId={cityId}
              setCityId={setCityId}
            />
            
            <BusinessList
              businesses={filteredBusinesses}
              selectedId={selectedBusinessId}
              onSelect={handleBusinessSelect}
            />
          </>
        )}
      </div>
    </div>
  );
}
