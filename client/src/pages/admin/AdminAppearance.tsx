import { AdminLayout } from "./AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Check, Palette, Loader2 } from "lucide-react";
import { designThemes, ThemeSlug, getAllThemes } from "@shared/themes";
import { cn } from "@/lib/utils";

export default function AdminAppearance() {
  const { toast } = useToast();

  const { data: currentThemeData, isLoading } = useQuery<{ theme: ThemeSlug }>({
    queryKey: ["/api/settings/theme"],
  });

  const updateThemeMutation = useMutation({
    mutationFn: async (theme: ThemeSlug) => {
      return apiRequest("PATCH", "/api/admin/settings/theme", { theme });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings/theme"] });
      toast({
        title: "Тема обновлена",
        description: "Новая тема применена ко всему сайту",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось обновить тему",
        variant: "destructive",
      });
    },
  });

  const currentTheme = currentThemeData?.theme || 'sapphire';
  const themes = getAllThemes();

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Palette className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-admin-appearance-title">
              Оформление сайта
            </h1>
            <p className="text-muted-foreground">
              Выберите цветовую схему для всего сайта
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {themes.map((theme) => (
            <Card
              key={theme.slug}
              className={cn(
                "relative overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-lg",
                currentTheme === theme.slug && "ring-2 ring-primary ring-offset-2"
              )}
              onClick={() => updateThemeMutation.mutate(theme.slug)}
              data-testid={`card-theme-${theme.slug}`}
            >
              <div
                className="h-32 w-full"
                style={{ background: theme.preview }}
              />
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{theme.name}</CardTitle>
                  {currentTheme === theme.slug && (
                    <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center">
                      <Check className="h-4 w-4 text-primary-foreground" />
                    </div>
                  )}
                </div>
                <CardDescription>{theme.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  {Object.entries(theme.cssVariables.light)
                    .filter(([key]) => key === '--primary' || key === '--accent')
                    .map(([key, value]) => (
                      <div
                        key={key}
                        className="h-8 w-8 rounded-full border-2 border-border"
                        style={{ backgroundColor: `hsl(${value})` }}
                        title={key.replace('--', '')}
                      />
                    ))}
                </div>
                <Button
                  variant={currentTheme === theme.slug ? "default" : "outline"}
                  className="w-full mt-4"
                  disabled={updateThemeMutation.isPending}
                  onClick={(e) => {
                    e.stopPropagation();
                    updateThemeMutation.mutate(theme.slug);
                  }}
                  data-testid={`button-select-theme-${theme.slug}`}
                >
                  {updateThemeMutation.isPending && updateThemeMutation.variables === theme.slug ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  {currentTheme === theme.slug ? "Активна" : "Выбрать"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Предпросмотр элементов</CardTitle>
            <CardDescription>
              Как будут выглядеть ключевые элементы интерфейса с выбранной темой
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-wrap gap-4">
              <Button variant="default">Основная кнопка</Button>
              <Button variant="secondary">Вторичная</Button>
              <Button variant="outline">Контурная</Button>
              <Button variant="ghost">Призрачная</Button>
              <Button variant="destructive">Опасная</Button>
            </div>
            
            <div className="flex flex-wrap gap-4">
              <div className="px-4 py-2 bg-primary text-primary-foreground rounded-lg">
                Primary
              </div>
              <div className="px-4 py-2 bg-accent text-accent-foreground rounded-lg">
                Accent
              </div>
              <div className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg">
                Secondary
              </div>
              <div className="px-4 py-2 bg-muted text-muted-foreground rounded-lg">
                Muted
              </div>
            </div>

            <div className="p-4 bg-card border border-border rounded-lg">
              <h3 className="font-semibold text-card-foreground">Карточка</h3>
              <p className="text-muted-foreground text-sm mt-1">
                Пример текста внутри карточки с различными стилями
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
