import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Trash2, ShieldCheck, Edit, User, Mail, Phone, MapPin, Search, Shield } from "lucide-react";
import { AdminLayout } from "./AdminLayout";
import { useToast } from "@/hooks/use-toast";
import { useState, useRef, useEffect, useCallback } from "react";
import type { Business } from "@shared/schema";
import type { User as UserType } from "@shared/models/auth";
import { useYandexMaps } from "@/hooks/use-yandex-maps";

type BusinessWithOwner = Business & { owner?: UserType };

export default function AdminBusinesses() {
  const { toast } = useToast();
  const [editingBusiness, setEditingBusiness] = useState<BusinessWithOwner | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editLatitude, setEditLatitude] = useState<number | null>(null);
  const [editLongitude, setEditLongitude] = useState<number | null>(null);
  const [addressSearch, setAddressSearch] = useState('');
  const [mapReady, setMapReady] = useState(false);
  const [trustScoreOverride, setTrustScoreOverride] = useState<string>('');
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const { isLoaded } = useYandexMaps();
  
  const { data: businesses, isLoading } = useQuery<BusinessWithOwner[]>({
    queryKey: ['/api/admin/businesses'],
  });

  const updateBusinessMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      return apiRequest('PATCH', `/api/admin/businesses/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      toast({ title: "Бизнес обновлен" });
      setEditDialogOpen(false);
      setEditingBusiness(null);
    },
  });

  const deleteBusinessMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/admin/businesses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      toast({ title: "Бизнес удален" });
    },
  });

  const handleEditSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingBusiness) return;
    
    const formData = new FormData(e.currentTarget);
    const parsedTrustScore = trustScoreOverride.trim() === '' ? null : parseInt(trustScoreOverride, 10);
    const data = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      category: formData.get('category') as string,
      address: formData.get('address') as string,
      website: formData.get('website') as string,
      phone: formData.get('phone') as string,
      openingHours: formData.get('openingHours') as string,
      latitude: editLatitude,
      longitude: editLongitude,
      trustScoreOverride: (parsedTrustScore !== null && !isNaN(parsedTrustScore)) 
        ? Math.min(100, Math.max(0, parsedTrustScore)) 
        : null,
    };
    
    updateBusinessMutation.mutate({ id: editingBusiness.id, data });
  };

  // Search address function
  const handleAddressSearch = useCallback(() => {
    if (!addressSearch.trim() || !mapInstanceRef.current) return;
    
    const ymaps = (window as any).ymaps;
    if (!ymaps) return;
    
    ymaps.geocode(addressSearch, { results: 1 }).then((res: any) => {
      const firstGeoObject = res.geoObjects.get(0);
      if (firstGeoObject) {
        const coords = firstGeoObject.geometry.getCoordinates();
        mapInstanceRef.current.setCenter(coords, 16);
        if (markerRef.current) {
          markerRef.current.geometry.setCoordinates(coords);
        }
        setEditLatitude(coords[0]);
        setEditLongitude(coords[1]);
        toast({ title: "Адрес найден" });
      } else {
        toast({ title: "Адрес не найден", variant: "destructive" });
      }
    }).catch(() => {
      toast({ title: "Ошибка поиска адреса", variant: "destructive" });
    });
  }, [addressSearch, toast]);

  // Initialize map when dialog opens - with delay to ensure container is rendered
  useEffect(() => {
    if (!editDialogOpen || !editingBusiness || !isLoaded) return;
    
    // Wait for dialog content to render
    const timeoutId = setTimeout(() => {
      if (!mapContainerRef.current || mapInstanceRef.current) return;
      
      const ymaps = (window as any).ymaps;
      if (!ymaps) return;

      ymaps.ready(() => {
        if (!mapContainerRef.current) return;
        
        const initialLat = editingBusiness.latitude ?? 55.7558;
        const initialLng = editingBusiness.longitude ?? 37.6173;
        
        // Ensure state is synchronized with business coordinates
        if (editingBusiness.latitude != null && editingBusiness.longitude != null) {
          setEditLatitude(editingBusiness.latitude);
          setEditLongitude(editingBusiness.longitude);
        }
        
        try {
          const map = new ymaps.Map(mapContainerRef.current, {
            center: [initialLat, initialLng],
            zoom: editingBusiness.latitude ? 15 : 10,
            controls: ['zoomControl'],
          });
          
          mapInstanceRef.current = map;
          
          // Create placemark
          const placemark = new ymaps.Placemark([initialLat, initialLng], {}, {
            preset: 'islands#redDotIcon',
            draggable: true,
          });
          
          markerRef.current = placemark;
          map.geoObjects.add(placemark);
          
          // Update coordinates when marker is dragged
          placemark.events.add('dragend', () => {
            const coords = placemark.geometry.getCoordinates();
            setEditLatitude(coords[0]);
            setEditLongitude(coords[1]);
          });
          
          // Update coordinates when clicking on map
          map.events.add('click', (e: any) => {
            const coords = e.get('coords');
            placemark.geometry.setCoordinates(coords);
            setEditLatitude(coords[0]);
            setEditLongitude(coords[1]);
          });
          
          setMapReady(true);
        } catch (error) {
          console.error('Map initialization error:', error);
        }
      });
    }, 300); // Wait 300ms for dialog to render
    
    return () => {
      clearTimeout(timeoutId);
    };
  }, [editDialogOpen, editingBusiness, isLoaded]);

  // Reset map when dialog closes
  useEffect(() => {
    if (!editDialogOpen) {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.destroy();
        } catch (e) {
          // Ignore destroy errors
        }
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
      setMapReady(false);
      setAddressSearch('');
    }
  }, [editDialogOpen]);

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-secondary rounded w-48" />
          {[1, 2, 3].map(i => <div key={i} className="h-20 bg-secondary rounded-lg" />)}
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-businesses-title">Управление бизнесами</h1>
          <p className="text-muted-foreground">Всего: {businesses?.length || 0}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Бизнесы</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {businesses?.map((business) => (
                <div key={business.id} className="p-4 border rounded-lg space-y-3" data-testid={`row-business-${business.id}`}>
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                        {business.logoUrl ? (
                          <img src={business.logoUrl} alt="" className="h-12 w-12 rounded-lg object-cover" />
                        ) : (
                          <span className="font-bold text-lg">{business.name?.[0]?.toUpperCase()}</span>
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium">{business.name}</p>
                          {business.verified && <ShieldCheck className="h-4 w-4 text-green-500" />}
                          <Badge variant={business.subscriptionPlan === 'business' ? 'default' : business.subscriptionPlan === 'pro' ? 'secondary' : 'outline'}>
                            {business.subscriptionPlan?.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{business.category}</p>
                        {business.address && (
                          <p className="text-sm text-muted-foreground">{business.address}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Верифицирован</span>
                        <Switch
                          checked={business.verified || false}
                          onCheckedChange={(checked) => updateBusinessMutation.mutate({ id: business.id, data: { verified: checked } })}
                          data-testid={`switch-verified-${business.id}`}
                        />
                      </div>
                      <Select
                        value={business.subscriptionPlan || 'free'}
                        onValueChange={(value) => updateBusinessMutation.mutate({ id: business.id, data: { subscriptionPlan: value } })}
                      >
                        <SelectTrigger className="w-32" data-testid={`select-plan-${business.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="free">Free</SelectItem>
                          <SelectItem value="pro">Pro</SelectItem>
                          <SelectItem value="business">Business</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <Dialog open={editDialogOpen && editingBusiness?.id === business.id} onOpenChange={(open) => {
                        setEditDialogOpen(open);
                        if (!open) setEditingBusiness(null);
                      }}>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => {
                              setEditingBusiness(business);
                              setEditLatitude(business.latitude ?? null);
                              setEditLongitude(business.longitude ?? null);
                              setTrustScoreOverride(business.trustScoreOverride?.toString() ?? '');
                              setEditDialogOpen(true);
                            }}
                            data-testid={`button-edit-${business.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Редактировать компанию</DialogTitle>
                          </DialogHeader>
                          <form onSubmit={handleEditSubmit} className="space-y-4">
                            <div className="space-y-2">
                              <Label htmlFor="name">Название</Label>
                              <Input 
                                id="name" 
                                name="name" 
                                defaultValue={editingBusiness?.name || ''} 
                                data-testid="input-edit-name"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="description">Описание</Label>
                              <Textarea 
                                id="description" 
                                name="description" 
                                defaultValue={editingBusiness?.description || ''} 
                                data-testid="input-edit-description"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="category">Категория</Label>
                              <Input 
                                id="category" 
                                name="category" 
                                defaultValue={editingBusiness?.category || ''} 
                                data-testid="input-edit-category"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="address">Адрес</Label>
                              <Input 
                                id="address" 
                                name="address" 
                                defaultValue={editingBusiness?.address || ''} 
                                data-testid="input-edit-address"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="website">Веб-сайт</Label>
                              <Input 
                                id="website" 
                                name="website" 
                                defaultValue={editingBusiness?.website || ''} 
                                data-testid="input-edit-website"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="phone">Телефон</Label>
                              <Input 
                                id="phone" 
                                name="phone" 
                                defaultValue={editingBusiness?.phone || ''} 
                                data-testid="input-edit-phone"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="openingHours">Часы работы</Label>
                              <Input 
                                id="openingHours" 
                                name="openingHours" 
                                defaultValue={editingBusiness?.openingHours || ''} 
                                data-testid="input-edit-hours"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="trustScore" className="flex items-center gap-2">
                                <Shield className="h-4 w-4" />
                                Индекс доверия (0-100)
                              </Label>
                              <Input 
                                id="trustScore" 
                                type="number"
                                min={0}
                                max={100}
                                value={trustScoreOverride}
                                onChange={(e) => setTrustScoreOverride(e.target.value)}
                                placeholder="Авто (оставьте пустым для расчётного)"
                                data-testid="input-edit-trust-score"
                              />
                              <p className="text-xs text-muted-foreground">
                                Оставьте пустым для автоматического расчёта. Введите число 0-100 для ручной установки.
                              </p>
                            </div>
                            <div className="space-y-2">
                              <Label className="flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                Местоположение на карте
                              </Label>
                              <div className="flex gap-2">
                                <Input
                                  placeholder="Поиск адреса..."
                                  value={addressSearch}
                                  onChange={(e) => setAddressSearch(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleAddressSearch();
                                    }
                                  }}
                                  data-testid="input-address-search"
                                />
                                <Button 
                                  type="button" 
                                  variant="outline" 
                                  size="icon"
                                  onClick={handleAddressSearch}
                                  disabled={!mapReady}
                                  data-testid="button-search-address"
                                >
                                  <Search className="h-4 w-4" />
                                </Button>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                Введите адрес для поиска, кликните на карту или перетащите маркер
                              </p>
                              <div 
                                ref={mapContainerRef} 
                                className="h-64 rounded-lg border bg-muted"
                                data-testid="map-edit-location"
                              >
                                {!mapReady && (
                                  <div className="h-full flex items-center justify-center text-muted-foreground">
                                    Загрузка карты...
                                  </div>
                                )}
                              </div>
                              {(editLatitude !== null && editLongitude !== null) && (
                                <p className="text-xs text-muted-foreground">
                                  Координаты: {editLatitude?.toFixed(6)}, {editLongitude?.toFixed(6)}
                                </p>
                              )}
                            </div>
                            <Button type="submit" className="w-full" disabled={updateBusinessMutation.isPending}>
                              {updateBusinessMutation.isPending ? "Сохранение..." : "Сохранить"}
                            </Button>
                          </form>
                        </DialogContent>
                      </Dialog>
                      
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteBusinessMutation.mutate(business.id)}
                        data-testid={`button-delete-${business.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  
                  {business.owner && (
                    <div className="bg-muted/50 p-3 rounded-lg">
                      <p className="text-sm font-medium mb-2 flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Владелец компании
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-4">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-muted-foreground">Имя:</span>
                          <span>{business.owner.firstName || 'Не указано'} {business.owner.lastName || ''}</span>
                        </div>
                        {business.owner.email && (
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            <a href={`mailto:${business.owner.email}`} className="text-primary hover:underline">
                              {business.owner.email}
                            </a>
                          </div>
                        )}
                        {business.owner.phone && (
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="h-3 w-3 text-muted-foreground" />
                            <a href={`tel:${business.owner.phone}`} className="text-primary hover:underline">
                              {business.owner.phone}
                            </a>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-muted-foreground">ID:</span>
                          <code className="text-xs bg-muted px-1 py-0.5 rounded">{business.ownerId}</code>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              
              {(!businesses || businesses.length === 0) && (
                <p className="text-center text-muted-foreground py-8">Нет зарегистрированных компаний</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
