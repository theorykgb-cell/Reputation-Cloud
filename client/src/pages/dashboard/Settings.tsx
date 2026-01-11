import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/use-auth";
import { useCurrentBusiness } from "@/hooks/use-current-business";
import { useCreateBusiness, useMyBusinesses } from "@/hooks/use-business";
import { useToast } from "@/hooks/use-toast";
import { useUpload } from "@/hooks/use-upload";
import { useState, useRef, useEffect } from "react";
import { Building2, Globe, MapPin, Save, Shield, Plus, Upload, Image, X, Phone, Clock, Navigation, Crown, Star, ExternalLink, Trash2 } from "lucide-react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { YandexMap, YandexMapRef } from "@/components/YandexMap";
import { SubscriptionPlans, CurrentPlanBadge } from "@/components/SubscriptionPlans";
import { useYandexMaps } from "@/hooks/use-yandex-maps";
import { Search, Loader2 } from "lucide-react";

export default function Settings() {
  const { user } = useAuth();
  const { business, isLoading, refetch, setCurrentBusinessId, allBusinesses } = useCurrentBusiness();
  const createBusiness = useCreateBusiness();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(business?.logoUrl || null);
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(business?.coverImageUrl || null);
  const [hasImageChanges, setHasImageChanges] = useState(false);
  const [mapPosition, setMapPosition] = useState<[number, number] | null>(
    business?.latitude && business?.longitude ? [business.latitude, business.longitude] : null
  );
  const [phone, setPhone] = useState(business?.phone || '');
  const [openingHours, setOpeningHours] = useState(business?.openingHours || '');
  const [hasLocationChanges, setHasLocationChanges] = useState(false);
  const { uploadFile, isUploading } = useUpload();
  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<YandexMapRef>(null);
  const addressSearchRef = useRef<HTMLDivElement>(null);
  const [showPlanDialog, setShowPlanDialog] = useState(false);
  const [addressSearch, setAddressSearch] = useState('');
  const [addressSuggestions, setAddressSuggestions] = useState<{ displayName: string; coordinates: [number, number] }[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { ymaps, isLoaded: mapsLoaded } = useYandexMaps();
  const [showExternalRatingForm, setShowExternalRatingForm] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<number | null>(null);
  const [externalRating, setExternalRating] = useState('');
  const [externalReviewCount, setExternalReviewCount] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Calculate business limits
  const hasBusinessPlan = allBusinesses.some(b => b.subscriptionPlan === 'business');
  const maxBusinesses = hasBusinessPlan ? 3 : 1;
  const canAddMore = allBusinesses.length < maxBusinesses;

  // Reset form state when business changes
  useEffect(() => {
    if (business) {
      setLogoUrl(business.logoUrl || null);
      setCoverImageUrl(business.coverImageUrl || null);
      setMapPosition(business.latitude && business.longitude ? [business.latitude, business.longitude] : null);
      setPhone(business.phone || '');
      setOpeningHours(business.openingHours || '');
      setHasImageChanges(false);
      setHasLocationChanges(false);
    }
  }, [business?.id]);

  // Address search with debounce
  useEffect(() => {
    if (!addressSearch.trim() || !mapsLoaded || !ymaps) {
      setAddressSuggestions([]);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setIsSearching(true);
      try {
        const geocoder = ymaps.geocode(addressSearch, { results: 5 });
        const result = await geocoder;
        const geoObjects = result.geoObjects;
        const suggestions: { displayName: string; coordinates: [number, number] }[] = [];
        
        geoObjects.each((obj: any) => {
          const coords = obj.geometry.getCoordinates();
          const name = obj.getAddressLine();
          suggestions.push({
            displayName: name,
            coordinates: [coords[0], coords[1]],
          });
        });
        
        setAddressSuggestions(suggestions);
        setShowSuggestions(suggestions.length > 0);
      } catch (err) {
        console.error('Geocoding error:', err);
        setAddressSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [addressSearch, mapsLoaded, ymaps]);

  const handleSelectAddress = (suggestion: { displayName: string; coordinates: [number, number] }) => {
    setMapPosition(suggestion.coordinates);
    setAddressSearch(suggestion.displayName);
    setShowSuggestions(false);
    setHasLocationChanges(true);
    mapRef.current?.setCenter(suggestion.coordinates, 17);
  };

  // Close suggestions on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (addressSearchRef.current && !addressSearchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const { data: platforms } = useQuery<{ id: number; name: string; slug: string; isSystemPlatform?: boolean }[]>({
    queryKey: ['/api/external-platforms'],
    queryFn: async () => {
      const res = await fetch('/api/external-platforms');
      return res.json();
    },
  });

  const { data: externalRatings, refetch: refetchExternalRatings } = useQuery<{ id: number; rating: number | null; reviewCount: number | null; externalUrl: string | null; platformId: number; platform: { id: number; name: string; slug: string; isSystemPlatform?: boolean } }[]>({
    queryKey: ['/api/businesses', business?.id, 'external-ratings'],
    queryFn: async () => {
      if (!business?.id) return [];
      const res = await fetch(`/api/businesses/${business.id}/external-ratings`);
      return res.json();
    },
    enabled: !!business?.id,
  });

  const { data: networkRating } = useQuery<{
    wikickRating: number | null;
    wikickReviewCount: number;
    sources: { platform: { id: number; name: string; slug: string; isSystemPlatform?: boolean }; rating: number | null; reviewCount: number | null; externalUrl: string | null; isSystem: boolean }[];
    weightedAverage: number | null;
    totalReviewCount: number;
    platformCount: number;
  }>({
    queryKey: ['/api/businesses', business?.id, 'network-rating'],
    queryFn: async () => {
      if (!business?.id) return { wikickRating: null, wikickReviewCount: 0, sources: [], weightedAverage: null, totalReviewCount: 0, platformCount: 0 };
      const res = await fetch(`/api/businesses/${business.id}/network-rating`);
      return res.json();
    },
    enabled: !!business?.id,
  });

  const saveExternalRatingMutation = useMutation({
    mutationFn: async (data: { platformId: number; rating: number | null; reviewCount: number | null; externalUrl: string | null }) => {
      const res = await fetch(`/api/businesses/${business?.id}/external-ratings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to save rating');
      return res.json();
    },
    onSuccess: () => {
      refetchExternalRatings();
      setShowExternalRatingForm(false);
      setSelectedPlatform(null);
      setExternalRating('');
      setExternalReviewCount('');
      setExternalUrl('');
      toast({ title: "Сохранено", description: "Рейтинг с внешней площадки добавлен" });
    },
    onError: () => {
      toast({ title: "Ошибка", description: "Не удалось сохранить рейтинг", variant: "destructive" });
    },
  });

  const deleteExternalRatingMutation = useMutation({
    mutationFn: async (ratingId: number) => {
      const res = await fetch(`/api/businesses/${business?.id}/external-ratings/${ratingId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to delete rating');
      return res.json();
    },
    onSuccess: () => {
      refetchExternalRatings();
      toast({ title: "Удалено", description: "Рейтинг удалён" });
    },
  });

  const handleSaveExternalRating = () => {
    if (!selectedPlatform) return;
    saveExternalRatingMutation.mutate({
      platformId: selectedPlatform,
      rating: externalRating ? parseFloat(externalRating) : null,
      reviewCount: externalReviewCount ? parseInt(externalReviewCount) : null,
      externalUrl: externalUrl || null,
    });
  };

  const updateBusinessMutation = useMutation({
    mutationFn: async (data: Record<string, any>) => {
      const res = await fetch(`/api/businesses/${business?.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to update business');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.businesses.my.path] });
      refetch();
      toast({ title: "Сохранено", description: "Настройки профиля обновлены" });
    },
    onError: () => {
      toast({ title: "Ошибка", description: "Не удалось сохранить изменения", variant: "destructive" });
    },
  });

  const handleCreateBusiness = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createBusiness.mutate({
      name: formData.get("name") as string,
      description: formData.get("description") as string || "",
      category: formData.get("category") as string,
      industry: formData.get("industry") as string || undefined,
      city: formData.get("city") as string || undefined,
      address: formData.get("address") as string || undefined,
      website: formData.get("website") as string || undefined,
    });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await uploadFile(file);
    if (result) {
      setLogoUrl(result.objectPath);
      setHasImageChanges(true);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await uploadFile(file);
    if (result) {
      setCoverImageUrl(result.objectPath);
      setHasImageChanges(true);
    }
  };

  const handleSaveImages = () => {
    updateBusinessMutation.mutate({
      logoUrl: logoUrl || null,
      coverImageUrl: coverImageUrl || null,
    }, {
      onSuccess: () => {
        setHasImageChanges(false);
      }
    });
  };

  const handleSaveLocation = () => {
    updateBusinessMutation.mutate({
      latitude: mapPosition ? mapPosition[0] : null,
      longitude: mapPosition ? mapPosition[1] : null,
      phone: phone || null,
      openingHours: openingHours || null,
    }, {
      onSuccess: () => {
        setHasLocationChanges(false);
        toast({ title: "Местоположение сохранено", description: "Ваша компания теперь отображается на карте" });
      }
    });
  };

  const handlePositionChange = (pos: [number, number]) => {
    setMapPosition(pos);
    setHasLocationChanges(true);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const formData = new FormData(e.currentTarget);
    updateBusinessMutation.mutate({
      name: formData.get("name") as string,
      description: formData.get("description") as string || "",
      category: formData.get("category") as string,
      industry: formData.get("industry") as string || undefined,
      city: formData.get("city") as string || undefined,
      address: formData.get("address") as string || undefined,
      website: formData.get("website") as string || undefined,
      logoUrl: logoUrl || business?.logoUrl || undefined,
      coverImageUrl: coverImageUrl || business?.coverImageUrl || undefined,
    });
    setSaving(false);
  };

  if (!business) {
    return (
      <>
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-foreground">Создание бизнеса</h1>
          <p className="text-muted-foreground">Зарегистрируйте ваш бизнес для управления репутацией</p>
        </div>

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Новый бизнес
            </CardTitle>
            <CardDescription>Заполните основную информацию о вашей компании</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateBusiness} className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Название компании *</Label>
                  <Input 
                    id="name" 
                    name="name"
                    placeholder="ООО Моя Компания"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Категория *</Label>
                  <Select name="category" defaultValue="Услуги">
                    <SelectTrigger>
                      <SelectValue placeholder="Выберите категорию" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Ритейл">Ритейл</SelectItem>
                      <SelectItem value="Услуги">Услуги</SelectItem>
                      <SelectItem value="Ресторан">Ресторан</SelectItem>
                      <SelectItem value="Технологии">Технологии</SelectItem>
                      <SelectItem value="Здоровье">Здоровье</SelectItem>
                      <SelectItem value="Образование">Образование</SelectItem>
                      <SelectItem value="Красота">Красота</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Описание</Label>
                <Textarea 
                  id="description" 
                  name="description"
                  placeholder="Расскажите о вашем бизнесе..."
                  className="min-h-[100px]"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="industry">Отрасль</Label>
                  <Input 
                    id="industry" 
                    name="industry"
                    placeholder="IT, Финансы, Производство..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">Город</Label>
                  <Input 
                    id="city" 
                    name="city"
                    placeholder="Москва"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="address" className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" /> Адрес
                  </Label>
                  <Input 
                    id="address" 
                    name="address"
                    placeholder="г. Москва, ул. Пушкина, д. 1"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website" className="flex items-center gap-2">
                    <Globe className="h-4 w-4" /> Веб-сайт
                  </Label>
                  <Input 
                    id="website" 
                    name="website"
                    placeholder="https://example.com"
                  />
                </div>
              </div>

              <Button type="submit" disabled={createBusiness.isPending} size="lg" className="w-full">
                <Building2 className="h-4 w-4 mr-2" />
                {createBusiness.isPending ? "Создание..." : "Создать бизнес"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-foreground">Настройки</h1>
        <p className="text-muted-foreground">Управляйте профилем вашего бизнеса</p>
      </div>

      {allBusinesses.length > 0 && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Мои компании
              </span>
              <span className="text-sm font-normal text-muted-foreground">
                {allBusinesses.length} из {maxBusinesses}
              </span>
            </CardTitle>
            <CardDescription>
              {hasBusinessPlan 
                ? "Тариф Бизнес позволяет управлять до 3 компаний" 
                : "Перейдите на тариф Бизнес для управления до 3 компаний"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {allBusinesses.map((b) => (
                <div 
                  key={b.id}
                  onClick={() => setCurrentBusinessId(b.id)}
                  data-testid={`business-card-${b.id}`}
                  className={`p-4 rounded-lg border cursor-pointer transition-all hover-elevate ${
                    business?.id === b.id 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {b.logoUrl ? (
                      <img src={b.logoUrl} alt={b.name} className="h-10 w-10 rounded-md object-cover" />
                    ) : (
                      <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                        <Building2 className="h-5 w-5 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{b.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{b.category}</p>
                    </div>
                    {business?.id === b.id && (
                      <Badge variant="secondary" className="shrink-0">Текущий</Badge>
                    )}
                  </div>
                </div>
              ))}
              
              {canAddMore && (
                <div 
                  onClick={() => setShowCreateForm(true)}
                  data-testid="button-add-business"
                  className="p-4 rounded-lg border border-dashed border-border cursor-pointer transition-all hover:border-primary/50 hover:bg-muted/50 flex items-center justify-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  <Plus className="h-5 w-5" />
                  <span>Добавить компанию</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Новая компания
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => { handleCreateBusiness(e); setShowCreateForm(false); }} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="new-name">Название компании *</Label>
                <Input 
                  id="new-name" 
                  name="name"
                  placeholder="ООО Моя Компания"
                  required
                  data-testid="input-new-business-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-category">Категория *</Label>
                <Select name="category" defaultValue="Услуги">
                  <SelectTrigger data-testid="select-new-business-category">
                    <SelectValue placeholder="Выберите категорию" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ритейл">Ритейл</SelectItem>
                    <SelectItem value="Услуги">Услуги</SelectItem>
                    <SelectItem value="Ресторан">Ресторан</SelectItem>
                    <SelectItem value="Технологии">Технологии</SelectItem>
                    <SelectItem value="Здоровье">Здоровье</SelectItem>
                    <SelectItem value="Образование">Образование</SelectItem>
                    <SelectItem value="Красота">Красота</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-description">Описание</Label>
              <Textarea 
                id="new-description" 
                name="description"
                placeholder="Расскажите о вашем бизнесе..."
                className="min-h-[80px]"
                data-testid="textarea-new-business-description"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="new-industry">Отрасль</Label>
                <Input 
                  id="new-industry" 
                  name="industry"
                  placeholder="IT, Финансы..."
                  data-testid="input-new-business-industry"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-city">Город</Label>
                <Input 
                  id="new-city" 
                  name="city"
                  placeholder="Москва"
                  data-testid="input-new-business-city"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="new-address">Адрес</Label>
                <Input 
                  id="new-address" 
                  name="address"
                  placeholder="ул. Пушкина, д. 1"
                  data-testid="input-new-business-address"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-website">Веб-сайт</Label>
                <Input 
                  id="new-website" 
                  name="website"
                  placeholder="https://example.com"
                  data-testid="input-new-business-website"
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={() => setShowCreateForm(false)}>
                Отмена
              </Button>
              <Button type="submit" disabled={createBusiness.isPending} data-testid="button-submit-new-business">
                <Building2 className="h-4 w-4 mr-2" />
                {createBusiness.isPending ? "Создание..." : "Создать"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Image className="h-5 w-5" />
                Изображения
              </CardTitle>
              <CardDescription>Логотип и обложка вашей компании</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-3">
                  <Label>Логотип компании</Label>
                  <div className="flex items-center gap-4">
                    <div className="h-20 w-20 rounded-lg border-2 border-dashed border-border flex items-center justify-center overflow-hidden bg-muted">
                      {(logoUrl || business?.logoUrl) ? (
                        <img 
                          src={logoUrl || business?.logoUrl || ''} 
                          alt="Logo" 
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Building2 className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <div className="space-y-2">
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleLogoUpload}
                        data-testid="input-logo-upload"
                      />
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm"
                        onClick={() => logoInputRef.current?.click()}
                        disabled={isUploading}
                        data-testid="button-upload-logo"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {isUploading ? "Загрузка..." : "Загрузить"}
                      </Button>
                      {(logoUrl || business?.logoUrl) && (
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm"
                          onClick={() => { setLogoUrl(''); setHasImageChanges(true); }}
                          data-testid="button-remove-logo"
                        >
                          <X className="h-4 w-4 mr-2" />
                          Удалить
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <Label>Обложка профиля</Label>
                  <div className="space-y-2">
                    <div className="h-24 w-full rounded-lg border-2 border-dashed border-border flex items-center justify-center overflow-hidden bg-muted">
                      {(coverImageUrl || business?.coverImageUrl) ? (
                        <img 
                          src={coverImageUrl || business?.coverImageUrl || ''} 
                          alt="Cover" 
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Image className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        ref={coverInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleCoverUpload}
                        data-testid="input-cover-upload"
                      />
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm"
                        onClick={() => coverInputRef.current?.click()}
                        disabled={isUploading}
                        data-testid="button-upload-cover"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {isUploading ? "Загрузка..." : "Загрузить обложку"}
                      </Button>
                      {(coverImageUrl || business?.coverImageUrl) && (
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm"
                          onClick={() => { setCoverImageUrl(''); setHasImageChanges(true); }}
                          data-testid="button-remove-cover"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              {hasImageChanges && (
                <div className="pt-4 border-t">
                  <Button 
                    onClick={handleSaveImages} 
                    disabled={updateBusinessMutation.isPending}
                    data-testid="button-save-images"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {updateBusinessMutation.isPending ? "Сохранение..." : "Сохранить изображения"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Основная информация
              </CardTitle>
              <CardDescription>Базовые данные о вашем бизнесе</CardDescription>
            </CardHeader>
            <CardContent>
              <form key={business?.id} onSubmit={handleSave} className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Название компании</Label>
                    <Input 
                      id="name"
                      name="name"
                      defaultValue={business?.name || ""} 
                      placeholder="ООО Компания"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Категория</Label>
                    <Select name="category" defaultValue={business?.category || "Ритейл"}>
                      <SelectTrigger>
                        <SelectValue placeholder="Выберите категорию" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Ритейл">Ритейл</SelectItem>
                        <SelectItem value="Услуги">Услуги</SelectItem>
                        <SelectItem value="Ресторан">Ресторан</SelectItem>
                        <SelectItem value="Технологии">Технологии</SelectItem>
                        <SelectItem value="Здоровье">Здоровье</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Описание</Label>
                  <Textarea 
                    id="description"
                    name="description"
                    defaultValue={business?.description || ""} 
                    placeholder="Расскажите о вашем бизнесе..."
                    className="min-h-[100px]"
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="industry">Отрасль</Label>
                    <Input 
                      id="industry"
                      name="industry"
                      defaultValue={business?.industry || ""} 
                      placeholder="IT, Финансы, Производство..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">Город</Label>
                    <Input 
                      id="city"
                      name="city"
                      defaultValue={business?.city || ""} 
                      placeholder="Москва"
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="address" className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" /> Адрес
                    </Label>
                    <Input 
                      id="address"
                      name="address"
                      defaultValue={business?.address || ""} 
                      placeholder="г. Москва, ул. Пушкина, д. 1"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website" className="flex items-center gap-2">
                      <Globe className="h-4 w-4" /> Веб-сайт
                    </Label>
                    <Input 
                      id="website"
                      name="website"
                      defaultValue={business?.website || ""} 
                      placeholder="https://example.com"
                    />
                  </div>
                </div>

                <Button type="submit" disabled={saving} className="w-full md:w-auto">
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? "Сохранение..." : "Сохранить изменения"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Navigation className="h-5 w-5" />
                Местоположение на карте
              </CardTitle>
              <CardDescription>Укажите расположение вашей компании для отображения на карте</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative" ref={addressSearchRef}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Поиск адреса..."
                    value={addressSearch}
                    onChange={(e) => {
                      setAddressSearch(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onFocus={() => addressSuggestions.length > 0 && setShowSuggestions(true)}
                    className="pl-10 pr-10"
                    data-testid="input-address-search"
                  />
                  {isSearching && (
                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                </div>
                {showSuggestions && addressSuggestions.length > 0 && (
                  <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-lg shadow-lg overflow-hidden">
                    {addressSuggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        type="button"
                        className="w-full text-left px-4 py-2 text-sm hover-elevate active-elevate-2 flex items-center gap-2"
                        onClick={() => handleSelectAddress(suggestion)}
                        data-testid={`suggestion-address-${index}`}
                      >
                        <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <span className="truncate">{suggestion.displayName}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="h-64 rounded-lg overflow-hidden border">
                <YandexMap
                  ref={mapRef}
                  center={mapPosition || [55.7558, 37.6173]}
                  zoom={mapPosition ? 15 : 5}
                  className="h-full w-full"
                  markers={mapPosition ? [{ id: 'location', latitude: mapPosition[0], longitude: mapPosition[1] }] : []}
                  onMapClick={handlePositionChange}
                  draggableMarker={true}
                  onMarkerDrag={handlePositionChange}
                />
              </div>
              <p className="text-sm text-muted-foreground">Введите адрес для поиска или кликните на карту</p>
              
              {mapPosition && (
                <div className="text-sm text-muted-foreground bg-muted p-2 rounded">
                  Координаты: {mapPosition[0].toFixed(6)}, {mapPosition[1].toFixed(6)}
                </div>
              )}
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" /> Телефон
                  </Label>
                  <Input 
                    id="phone"
                    value={phone}
                    onChange={(e) => { setPhone(e.target.value); setHasLocationChanges(true); }}
                    placeholder="+7 (999) 123-45-67"
                    data-testid="input-phone"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="openingHours" className="flex items-center gap-2">
                    <Clock className="h-4 w-4" /> Часы работы
                  </Label>
                  <Input 
                    id="openingHours"
                    value={openingHours}
                    onChange={(e) => { setOpeningHours(e.target.value); setHasLocationChanges(true); }}
                    placeholder="Пн-Пт: 9:00-18:00"
                    data-testid="input-opening-hours"
                  />
                </div>
              </div>
              
              {hasLocationChanges && (
                <Button 
                  onClick={handleSaveLocation} 
                  disabled={updateBusinessMutation.isPending}
                  data-testid="button-save-location"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {updateBusinessMutation.isPending ? "Сохранение..." : "Сохранить местоположение"}
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Уведомления</CardTitle>
              <CardDescription>Настройте оповещения о новых отзывах</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Email уведомления</p>
                  <p className="text-sm text-muted-foreground">Получать письма о новых отзывах</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Еженедельный отчёт</p>
                  <p className="text-sm text-muted-foreground">Сводка аналитики каждую неделю</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Негативные отзывы</p>
                  <p className="text-sm text-muted-foreground">Моментальные уведомления об отрицательных отзывах</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5" />
                Рейтинг на других площадках
              </CardTitle>
              <CardDescription>Добавьте ваш рейтинг с Яндекс Карт, Отзовика и других платформ</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {networkRating && networkRating.weightedAverage !== null && (
                <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl p-4 mb-2" data-testid="network-average-settings">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Средний рейтинг в сети</span>
                    <span className="text-xs text-muted-foreground">{networkRating.platformCount} площадок</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-2xl font-bold text-primary">{networkRating.weightedAverage.toFixed(1)}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-1">
                        {[1,2,3,4,5].map((star) => (
                          <Star 
                            key={star} 
                            className={`w-4 h-4 ${star <= Math.round(networkRating.weightedAverage!) ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground/30'}`} 
                          />
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{networkRating.totalReviewCount.toLocaleString('ru-RU')} отзывов всего</p>
                    </div>
                  </div>
                </div>
              )}

              {networkRating && networkRating.wikickRating !== null && (
                <div className="flex items-center justify-between p-3 bg-primary/5 border border-primary/20 rounded-lg" data-testid="external-rating-wikick">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-bold text-white">W</div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">Wikick</p>
                        <span className="text-[10px] px-1.5 py-0.5 bg-primary/10 text-primary rounded">авто</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                          {networkRating.wikickRating.toFixed(1)}
                        </span>
                        <span>({networkRating.wikickReviewCount} отзывов)</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">Расчитывается автоматически</span>
                </div>
              )}

              {externalRatings && externalRatings.length > 0 && (
                <div className="space-y-3">
                  {externalRatings.filter(ext => ext.platform.slug !== 'wikick').map((ext) => (
                    <div key={ext.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg" data-testid={`external-rating-${ext.platform.slug}`}>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center font-bold text-primary">
                          {ext.platform.slug === 'yandex' ? 'Я' : 
                           ext.platform.slug === 'otzovik' ? 'О' : 
                           ext.platform.slug === '2gis' ? '2' : 
                           ext.platform.slug === 'google' ? 'G' : 
                           ext.platform.slug.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium">{ext.platform.name}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            {ext.rating !== null && (
                              <span className="flex items-center gap-1">
                                <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                                {ext.rating.toFixed(1)}
                              </span>
                            )}
                            {ext.reviewCount !== null && (
                              <span>({ext.reviewCount} отзывов)</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {ext.externalUrl && (
                          <a href={ext.externalUrl} target="_blank" rel="noopener" className="text-primary hover:text-primary/80">
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          onClick={() => deleteExternalRatingMutation.mutate(ext.id)}
                          disabled={deleteExternalRatingMutation.isPending}
                          data-testid={`button-delete-external-${ext.platform.slug}`}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {showExternalRatingForm ? (
                <div className="space-y-4 p-4 border rounded-lg">
                  <div className="space-y-2">
                    <Label>Площадка</Label>
                    <Select value={selectedPlatform?.toString() || ''} onValueChange={(v) => setSelectedPlatform(parseInt(v))}>
                      <SelectTrigger data-testid="select-external-platform">
                        <SelectValue placeholder="Выберите площадку" />
                      </SelectTrigger>
                      <SelectContent>
                        {platforms?.filter(p => !p.isSystemPlatform && !externalRatings?.some(r => r.platformId === p.id)).map((platform) => (
                          <SelectItem key={platform.id} value={platform.id.toString()}>{platform.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Рейтинг (0-5)</Label>
                      <Input 
                        type="number" 
                        min="0" 
                        max="5" 
                        step="0.1"
                        value={externalRating}
                        onChange={(e) => setExternalRating(e.target.value)}
                        placeholder="4.8"
                        data-testid="input-external-rating"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Количество отзывов</Label>
                      <Input 
                        type="number" 
                        min="0"
                        value={externalReviewCount}
                        onChange={(e) => setExternalReviewCount(e.target.value)}
                        placeholder="156"
                        data-testid="input-external-review-count"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Ссылка на профиль (опционально)</Label>
                    <Input 
                      type="url"
                      value={externalUrl}
                      onChange={(e) => setExternalUrl(e.target.value)}
                      placeholder="https://yandex.ru/maps/org/..."
                      data-testid="input-external-url"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={handleSaveExternalRating} 
                      disabled={!selectedPlatform || saveExternalRatingMutation.isPending}
                      data-testid="button-save-external-rating"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {saveExternalRatingMutation.isPending ? 'Сохранение...' : 'Сохранить'}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setShowExternalRatingForm(false);
                        setSelectedPlatform(null);
                        setExternalRating('');
                        setExternalReviewCount('');
                        setExternalUrl('');
                      }}
                      data-testid="button-cancel-external-rating"
                    >
                      Отмена
                    </Button>
                  </div>
                </div>
              ) : (
                <Button 
                  variant="outline" 
                  onClick={() => setShowExternalRatingForm(true)}
                  disabled={platforms?.length === externalRatings?.length}
                  data-testid="button-add-external-rating"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Добавить площадку
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6" key={`sidebar-${business?.id}`}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5" />
                Тарифный план
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center p-4 bg-primary/5 rounded-xl border border-primary/20 mb-4">
                <p className="text-sm text-muted-foreground mb-1">Текущий план</p>
                <p className="text-2xl font-bold text-primary capitalize">
                  {business?.subscriptionPlan === 'business' ? 'Бизнес' : 
                   business?.subscriptionPlan === 'pro' ? 'Профессионал' : 'Бесплатный'}
                </p>
                {business?.subscriptionPlan && business.subscriptionPlan !== 'free' && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {business.subscriptionPlan === 'pro' ? '2 990' : '7 990'} руб/мес
                  </p>
                )}
              </div>
              <ul className="space-y-2 text-sm mb-4">
                {business?.subscriptionPlan === 'free' && (
                  <>
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      Базовый профиль
                    </li>
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      До 10 отзывов в месяц
                    </li>
                  </>
                )}
                {business?.subscriptionPlan === 'pro' && (
                  <>
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      AI-аналитика настроений
                    </li>
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      QR-код для сбора отзывов
                    </li>
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      Приватные ответы
                    </li>
                  </>
                )}
                {business?.subscriptionPlan === 'business' && (
                  <>
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      Всё из плана Профессионал
                    </li>
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      Виджет для сайта
                    </li>
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      Приоритетная поддержка 24/7
                    </li>
                  </>
                )}
              </ul>
              <Button 
                variant={business?.subscriptionPlan === 'business' ? 'secondary' : 'default'}
                className="w-full"
                onClick={() => setShowPlanDialog(true)}
                data-testid="button-upgrade-plan"
              >
                {business?.subscriptionPlan === 'business' ? 'Управление планом' : 'Улучшить план'}
              </Button>
            </CardContent>
          </Card>

          <Dialog open={showPlanDialog} onOpenChange={setShowPlanDialog}>
            <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl">Выберите тарифный план</DialogTitle>
              </DialogHeader>
              <div className="py-4">
                <SubscriptionPlans 
                  currentPlan={business?.subscriptionPlan || 'free'}
                  businessId={business?.id}
                  onUpgrade={() => {
                    setShowPlanDialog(false);
                    refetch();
                  }}
                />
              </div>
            </DialogContent>
          </Dialog>

          <Card className="border-destructive/30 bg-destructive/5">
            <CardHeader>
              <CardTitle className="text-destructive">Опасная зона</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Удаление аккаунта приведет к потере всех данных.
              </p>
              <Button variant="destructive" size="sm" className="w-full">
                Удалить аккаунт
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
