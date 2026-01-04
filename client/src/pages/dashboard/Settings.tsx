import { DashboardLayout } from "./DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import { useCurrentBusiness } from "@/hooks/use-current-business";
import { useCreateBusiness } from "@/hooks/use-business";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Building2, Globe, MapPin, Save, Shield, Plus } from "lucide-react";

export default function Settings() {
  const { user } = useAuth();
  const { business, isLoading } = useCurrentBusiness();
  const createBusiness = useCreateBusiness();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const handleCreateBusiness = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createBusiness.mutate({
      name: formData.get("name") as string,
      description: formData.get("description") as string || "",
      category: formData.get("category") as string,
      address: formData.get("address") as string || undefined,
      website: formData.get("website") as string || undefined,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await new Promise(r => setTimeout(r, 1000));
    toast({ title: "Сохранено", description: "Настройки профиля обновлены" });
    setSaving(false);
  };

  if (!business) {
    return (
      <DashboardLayout>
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
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-foreground">Настройки</h1>
        <p className="text-muted-foreground">Управляйте профилем вашего бизнеса</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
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
                      defaultValue={business?.name || ""} 
                      placeholder="ООО Компания"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Категория</Label>
                    <Select defaultValue={business?.category || "Ритейл"}>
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
                    defaultValue={business?.description || ""} 
                    placeholder="Расскажите о вашем бизнесе..."
                    className="min-h-[100px]"
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="address" className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" /> Адрес
                    </Label>
                    <Input 
                      id="address" 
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
                <Shield className="h-5 w-5" />
                Тарифный план
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center p-4 bg-primary/5 rounded-xl border border-primary/20 mb-4">
                <p className="text-sm text-muted-foreground mb-1">Текущий план</p>
                <p className="text-2xl font-bold text-primary uppercase">{business?.subscriptionPlan || "Free"}</p>
              </div>
              <ul className="space-y-2 text-sm mb-4">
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
              </ul>
              <Button variant="outline" className="w-full">
                Улучшить план
              </Button>
            </CardContent>
          </Card>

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
    </DashboardLayout>
  );
}
