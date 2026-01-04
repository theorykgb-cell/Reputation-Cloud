import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Check, Crown, Zap, Building2, Star, BarChart3, MessageSquare, QrCode, Code, Headphones, Shield, TrendingUp, Users, Sparkles } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { api } from "@shared/routes";
import type { Business } from "@shared/schema";

interface PlanFeature {
  text: string;
  icon: React.ReactNode;
  included: boolean;
}

interface PricingPlan {
  id: 'free' | 'pro' | 'business';
  name: string;
  price: number;
  period: string;
  description: string;
  features: PlanFeature[];
  highlighted?: boolean;
  badge?: string;
}

const plans: PricingPlan[] = [
  {
    id: 'free',
    name: 'Бесплатный',
    price: 0,
    period: 'навсегда',
    description: 'Для начала работы с платформой',
    features: [
      { text: 'Базовый профиль компании', icon: <Building2 className="w-4 h-4" />, included: true },
      { text: 'Сбор до 10 отзывов в месяц', icon: <MessageSquare className="w-4 h-4" />, included: true },
      { text: 'Публичные ответы на отзывы', icon: <MessageSquare className="w-4 h-4" />, included: true },
      { text: 'Отображение на карте', icon: <Star className="w-4 h-4" />, included: true },
      { text: 'AI-аналитика настроений', icon: <Sparkles className="w-4 h-4" />, included: false },
      { text: 'Приватные ответы клиентам', icon: <Shield className="w-4 h-4" />, included: false },
      { text: 'QR-код для сбора отзывов', icon: <QrCode className="w-4 h-4" />, included: false },
      { text: 'Виджет для сайта', icon: <Code className="w-4 h-4" />, included: false },
    ],
  },
  {
    id: 'pro',
    name: 'Профессионал',
    price: 2990,
    period: 'месяц',
    description: 'Для растущих компаний',
    highlighted: true,
    badge: 'Популярный',
    features: [
      { text: 'Всё из бесплатного плана', icon: <Check className="w-4 h-4" />, included: true },
      { text: 'Безлимитный сбор отзывов', icon: <MessageSquare className="w-4 h-4" />, included: true },
      { text: 'AI-аналитика настроений', icon: <Sparkles className="w-4 h-4" />, included: true },
      { text: 'Приватные ответы клиентам', icon: <Shield className="w-4 h-4" />, included: true },
      { text: 'QR-код для сбора отзывов', icon: <QrCode className="w-4 h-4" />, included: true },
      { text: 'Подробная статистика NPS', icon: <BarChart3 className="w-4 h-4" />, included: true },
      { text: 'Экспорт данных в Excel', icon: <TrendingUp className="w-4 h-4" />, included: true },
      { text: 'Виджет для сайта', icon: <Code className="w-4 h-4" />, included: false },
    ],
  },
  {
    id: 'business',
    name: 'Бизнес',
    price: 7990,
    period: 'месяц',
    description: 'Для крупных организаций',
    badge: 'Максимум возможностей',
    features: [
      { text: 'Всё из плана Профессионал', icon: <Check className="w-4 h-4" />, included: true },
      { text: 'Виджет для встраивания на сайт', icon: <Code className="w-4 h-4" />, included: true },
      { text: 'API-интеграция', icon: <Zap className="w-4 h-4" />, included: true },
      { text: 'Мульти-локации (до 10)', icon: <Building2 className="w-4 h-4" />, included: true },
      { text: 'Командный доступ (до 5 сотр.)', icon: <Users className="w-4 h-4" />, included: true },
      { text: 'Белый лейбл виджетов', icon: <Crown className="w-4 h-4" />, included: true },
      { text: 'Приоритетная поддержка 24/7', icon: <Headphones className="w-4 h-4" />, included: true },
      { text: 'Персональный менеджер', icon: <Star className="w-4 h-4" />, included: true },
    ],
  },
];

interface SubscriptionPlansProps {
  currentPlan?: string;
  businessId?: number;
  onUpgrade?: () => void;
}

export function SubscriptionPlans({ currentPlan = 'free', businessId, onUpgrade }: SubscriptionPlansProps) {
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const upgradeMutation = useMutation({
    mutationFn: async (planId: string) => {
      const res = await fetch(`/api/businesses/${businessId}/upgrade`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planId }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to upgrade plan');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.businesses.my.path] });
      toast({ 
        title: "План обновлён", 
        description: `Вы успешно перешли на тариф "${selectedPlan?.name}"` 
      });
      setShowConfirmDialog(false);
      onUpgrade?.();
    },
    onError: (error: any) => {
      let message = "Не удалось обновить план. Попробуйте позже.";
      if (error?.message?.includes('401') || error?.message?.includes('Unauthorized')) {
        message = "Необходимо войти в систему.";
      } else if (error?.message?.includes('403') || error?.message?.includes('Not authorized')) {
        message = "У вас нет прав на изменение этого плана.";
      }
      toast({ 
        title: "Ошибка", 
        description: message, 
        variant: "destructive" 
      });
    },
  });

  const handleSelectPlan = (plan: PricingPlan) => {
    if (plan.id === currentPlan) return;
    setSelectedPlan(plan);
    setShowConfirmDialog(true);
  };

  const handleConfirmUpgrade = () => {
    if (selectedPlan && businessId) {
      upgradeMutation.mutate(selectedPlan.id);
    }
  };

  const getPlanOrder = (planId: string) => {
    const order = { 'free': 0, 'pro': 1, 'business': 2 };
    return order[planId as keyof typeof order] || 0;
  };

  const isUpgrade = (planId: string) => getPlanOrder(planId) > getPlanOrder(currentPlan);
  const isDowngrade = (planId: string) => getPlanOrder(planId) < getPlanOrder(currentPlan);

  return (
    <>
      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = plan.id === currentPlan;
          const canUpgrade = isUpgrade(plan.id);
          const canDowngrade = isDowngrade(plan.id);

          return (
            <Card 
              key={plan.id}
              className={`relative overflow-visible ${
                plan.highlighted 
                  ? 'ring-2 ring-primary shadow-xl md:scale-105 z-10' 
                  : 'shadow-lg'
              } ${isCurrent ? 'ring-2 ring-green-500' : ''}`}
              data-testid={`card-plan-${plan.id}`}
            >
              {plan.badge && (
                <Badge 
                  className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1"
                  variant={plan.highlighted ? 'default' : 'secondary'}
                >
                  {plan.badge}
                </Badge>
              )}
              {isCurrent && (
                <Badge 
                  className="absolute -top-3 right-4 px-3 py-1 bg-green-500"
                >
                  Текущий план
                </Badge>
              )}
              <CardHeader className="pt-8">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="pt-4">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">
                      {plan.price === 0 ? 'Бесплатно' : `${plan.price.toLocaleString()}`}
                    </span>
                    {plan.price > 0 && (
                      <span className="text-muted-foreground">руб/{plan.period}</span>
                    )}
                  </div>
                  {plan.price > 0 && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {Math.round(plan.price / 30).toLocaleString()} руб/день
                    </p>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li 
                      key={idx} 
                      className={`flex items-center gap-3 text-sm ${
                        feature.included ? '' : 'text-muted-foreground line-through'
                      }`}
                    >
                      <span className={feature.included ? 'text-primary' : 'text-muted-foreground'}>
                        {feature.icon}
                      </span>
                      {feature.text}
                    </li>
                  ))}
                </ul>

                <Button
                  className="w-full mt-4"
                  variant={isCurrent ? 'secondary' : plan.highlighted ? 'default' : 'outline'}
                  disabled={isCurrent || upgradeMutation.isPending || !businessId}
                  onClick={() => handleSelectPlan(plan)}
                  data-testid={`button-select-plan-${plan.id}`}
                >
                  {isCurrent ? 'Текущий план' : canUpgrade ? 'Улучшить план' : canDowngrade ? 'Понизить' : 'Выбрать'}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedPlan && isUpgrade(selectedPlan.id) 
                ? 'Подтверждение улучшения плана' 
                : 'Подтверждение изменения плана'}
            </DialogTitle>
            <DialogDescription>
              {selectedPlan && (
                <>
                  Вы переходите на тариф <strong>"{selectedPlan.name}"</strong>
                  {selectedPlan.price > 0 && (
                    <> стоимостью <strong>{selectedPlan.price.toLocaleString()} руб/{selectedPlan.period}</strong></>
                  )}
                  .
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {selectedPlan && (
            <div className="py-4">
              <h4 className="font-medium mb-3">Что вы получите:</h4>
              <ul className="space-y-2">
                {selectedPlan.features.filter(f => f.included).map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500" />
                    {feature.text}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)} data-testid="button-cancel-upgrade">
              Отмена
            </Button>
            <Button 
              onClick={handleConfirmUpgrade} 
              disabled={upgradeMutation.isPending || !businessId}
              data-testid="button-confirm-upgrade"
            >
              {upgradeMutation.isPending ? 'Обработка...' : 'Подтвердить'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function CurrentPlanBadge({ plan }: { plan: string }) {
  const planInfo = plans.find(p => p.id === plan) || plans[0];
  
  return (
    <div className="flex items-center gap-2">
      <Badge variant={plan === 'business' ? 'default' : plan === 'pro' ? 'secondary' : 'outline'}>
        {planInfo.name}
      </Badge>
      {plan !== 'free' && (
        <span className="text-sm text-muted-foreground">
          {planInfo.price.toLocaleString()} руб/мес
        </span>
      )}
    </div>
  );
}
