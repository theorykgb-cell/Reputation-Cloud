import { useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon, divIcon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { MapPin, Star, Phone, Clock, Building2, ChevronRight, Search, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Navigation } from '@/components/Navigation';
import type { Business } from '@shared/schema';

interface MapBusiness extends Business {
  averageRating?: number;
  reviewCount?: number;
}

const russiaCenter: [number, number] = [55.7558, 37.6173];

const defaultIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function createClusterIcon(count: number) {
  return divIcon({
    html: `<div class="cluster-icon">${count}</div>`,
    className: 'custom-cluster-icon',
    iconSize: [40, 40],
  });
}

function BusinessPopup({ business }: { business: MapBusiness }) {
  const [showPhone, setShowPhone] = useState(false);
  
  return (
    <div className="min-w-[280px] max-w-[320px]">
      {business.coverImageUrl && (
        <div className="relative h-32 -mx-3 -mt-3 mb-3 overflow-hidden rounded-t-lg">
          <img 
            src={business.coverImageUrl} 
            alt={business.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          {business.logoUrl && (
            <img 
              src={business.logoUrl}
              alt=""
              className="absolute bottom-2 left-2 w-12 h-12 rounded-lg border-2 border-white object-cover"
            />
          )}
        </div>
      )}
      
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-base leading-tight">{business.name}</h3>
          {business.verified && (
            <Badge variant="secondary" className="shrink-0 text-xs">Проверено</Badge>
          )}
        </div>
        
        <div className="flex items-center gap-2 text-sm">
          <div className="flex items-center gap-1 text-amber-500">
            <Star className="w-4 h-4 fill-current" />
            <span className="font-medium">{business.averageRating?.toFixed(1) || '0.0'}</span>
          </div>
          <span className="text-muted-foreground">
            {business.reviewCount || 0} отзывов
          </span>
        </div>
        
        {business.address && (
          <p className="text-sm text-muted-foreground flex items-start gap-1.5">
            <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{business.address}</span>
          </p>
        )}
        
        {business.openingHours && (
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            <Clock className="w-4 h-4 shrink-0" />
            <span>{business.openingHours}</span>
          </p>
        )}
        
        {business.phone && (
          <Button
            variant="default"
            className="w-full mt-2"
            onClick={() => setShowPhone(!showPhone)}
            data-testid={`button-show-phone-${business.id}`}
          >
            <Phone className="w-4 h-4 mr-2" />
            {showPhone ? business.phone : `${business.phone.slice(0, 8)}... — показать`}
          </Button>
        )}
        
        <Link href={`/businesses/${business.id}`}>
          <Button variant="outline" className="w-full mt-2" data-testid={`link-business-${business.id}`}>
            Подробнее
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

function MapControls({ 
  searchQuery, 
  setSearchQuery, 
  category, 
  setCategory,
  categories 
}: {
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  category: string;
  setCategory: (v: string) => void;
  categories: string[];
}) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute top-4 left-4 right-4 z-[1000] flex flex-wrap gap-2"
    >
      <div className="relative flex-1 min-w-[200px] max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Поиск компании..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 bg-background/95 backdrop-blur-sm shadow-lg border-0"
          data-testid="input-map-search"
        />
      </div>
      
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
  onSelect: (id: number) => void;
}) {
  return (
    <div className="absolute bottom-4 left-4 right-4 z-[1000] md:left-auto md:top-20 md:bottom-4 md:w-80">
      <Card className="bg-background/95 backdrop-blur-sm shadow-xl max-h-[300px] md:max-h-[calc(100vh-120px)] overflow-hidden flex flex-col">
        <div className="p-3 border-b flex items-center gap-2">
          <Building2 className="w-4 h-4 text-primary" />
          <span className="font-medium text-sm">Компании на карте</span>
          <Badge variant="secondary" className="ml-auto">{businesses.length}</Badge>
        </div>
        <div className="overflow-y-auto flex-1">
          {businesses.map(business => (
            <button
              key={business.id}
              onClick={() => onSelect(business.id)}
              className={`w-full p-3 text-left hover-elevate border-b last:border-b-0 transition-colors ${
                selectedId === business.id ? 'bg-primary/10' : ''
              }`}
              data-testid={`button-select-business-${business.id}`}
            >
              <div className="flex items-start gap-3">
                {business.logoUrl ? (
                  <img src={business.logoUrl} alt="" className="w-10 h-10 rounded-lg object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{business.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star className="w-3 h-3 fill-current" />
                      <span className="text-xs font-medium">{business.averageRating?.toFixed(1) || '0.0'}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{business.city}</span>
                  </div>
                </div>
              </div>
            </button>
          ))}
          {businesses.length === 0 && (
            <div className="p-6 text-center text-muted-foreground text-sm">
              Нет компаний с указанным местоположением
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

function MapViewUpdater({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}

export default function Map() {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedBusinessId, setSelectedBusinessId] = useState<number | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>(russiaCenter);
  const [mapZoom, setMapZoom] = useState(5);

  const { data: mapData, isLoading } = useQuery<{ businesses: MapBusiness[]; categories: string[] }>({
    queryKey: ['/api/businesses/map'],
  });

  const filteredBusinesses = useMemo(() => {
    if (!mapData?.businesses) return [];
    
    return mapData.businesses.filter(b => {
      if (!b.latitude || !b.longitude) return false;
      
      const matchesSearch = !searchQuery || 
        b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.city?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = category === 'all' || b.category === category;
      
      return matchesSearch && matchesCategory;
    });
  }, [mapData?.businesses, searchQuery, category]);

  const handleBusinessSelect = (id: number) => {
    setSelectedBusinessId(id);
    const business = filteredBusinesses.find(b => b.id === id);
    if (business?.latitude && business?.longitude) {
      setMapCenter([business.latitude, business.longitude]);
      setMapZoom(15);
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
            <MapContainer
              center={russiaCenter}
              zoom={5}
              className="h-full w-full"
              zoomControl={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              {filteredBusinesses.map(business => (
                <Marker
                  key={business.id}
                  position={[business.latitude!, business.longitude!]}
                  icon={defaultIcon}
                  eventHandlers={{
                    click: () => setSelectedBusinessId(business.id),
                  }}
                >
                  <Popup>
                    <BusinessPopup business={business} />
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
            
            <MapControls
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              category={category}
              setCategory={setCategory}
              categories={mapData?.categories || []}
            />
            
            <BusinessList
              businesses={filteredBusinesses}
              selectedId={selectedBusinessId}
              onSelect={handleBusinessSelect}
            />
          </>
        )}
      </div>
      
      <style>{`
        .leaflet-popup-content-wrapper {
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.15);
        }
        .leaflet-popup-content {
          margin: 12px;
        }
        .leaflet-container {
          font-family: inherit;
        }
        .custom-cluster-icon .cluster-icon {
          background: linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)));
          color: white;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 14px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        }
      `}</style>
    </div>
  );
}
