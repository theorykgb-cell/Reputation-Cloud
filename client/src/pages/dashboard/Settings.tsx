import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/use-auth";
import { useCurrentBusiness } from "@/hooks/use-current-business";
import { useCreateBusiness } from "@/hooks/use-business";
import { useToast } from "@/hooks/use-toast";
import { useUpload } from "@/hooks/use-upload";
import { useState, useRef, useEffect } from "react";
import { Building2, Globe, MapPin, Save, Shield, Plus, Upload, Image, X, Phone, Clock, Navigation, Crown } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { YandexMap } from "@/components/YandexMap";
import { SubscriptionPlans, CurrentPlanBadge } from "@/components/SubscriptionPlans";

export default function Settings() {
  const { user } = useAuth();
  const { business, isLoading, refetch } = useCurrentBusiness();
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
  const [showPlanDialog, setShowPlanDialog] = useState(false);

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
              <form onSubmit={handleSave} className="space-y-6">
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
              <div className="h-64 rounded-lg overflow-hidden border">
                <YandexMap
                  center={mapPosition || [55.7558, 37.6173]}
                  zoom={mapPosition ? 15 : 5}
                  className="h-full w-full"
                  markers={mapPosition ? [{ id: 'location', latitude: mapPosition[0], longitude: mapPosition[1] }] : []}
                  onMapClick={handlePositionChange}
                  draggableMarker={true}
                  onMarkerDrag={handlePositionChange}
                />
              </div>
              <p className="text-sm text-muted-foreground">Кликните на карту, чтобы указать местоположение</p>
              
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
        </div>

        <div className="space-y-6">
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
