import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Gift, Percent, Coffee, Coins, Ticket, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface AuthorBonus {
  id: number;
  businessId: number;
  authorId: number;
  type: "discount" | "freebie" | "cashback" | "points";
  title: string;
  description: string | null;
  value: string;
  code: string | null;
  expiresAt: string | null;
  isRedeemed: boolean;
  redeemedAt: string | null;
  createdAt: string;
  business: {
    id: number;
    name: string;
    logoUrl: string | null;
  };
}

const typeIcons = {
  discount: Percent,
  freebie: Coffee,
  cashback: Coins,
  points: Ticket,
};

const typeLabels = {
  discount: "Скидка",
  freebie: "Подарок",
  cashback: "Кэшбэк",
  points: "Баллы",
};

export function AuthorBonuses() {
  const { data, isLoading } = useQuery<{ bonuses: AuthorBonus[] }>({
    queryKey: ["/api/author/bonuses"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const bonuses = data?.bonuses || [];
  const activeBonuses = bonuses.filter(b => !b.isRedeemed);
  const usedBonuses = bonuses.filter(b => b.isRedeemed);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gift className="h-5 w-5 text-primary" />
          Карта лояльности
        </CardTitle>
        <CardDescription>
          Бонусы и скидки от компаний за ваши отзывы
        </CardDescription>
      </CardHeader>
      <CardContent>
        {bonuses.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Gift className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Пока нет бонусов.</p>
            <p className="text-sm mt-2">
              Оставляйте качественные отзывы, и компании смогут вас поблагодарить!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {activeBonuses.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  Активные бонусы ({activeBonuses.length})
                </h4>
                <div className="space-y-3">
                  {activeBonuses.map((bonus) => {
                    const Icon = typeIcons[bonus.type];
                    const isExpiring = bonus.expiresAt && 
                      new Date(bonus.expiresAt).getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000;
                    
                    return (
                      <div
                        key={bonus.id}
                        className="p-4 rounded-lg border bg-card hover:shadow-md transition-shadow"
                        data-testid={`card-bonus-${bonus.id}`}
                      >
                        <div className="flex items-start gap-4">
                          <div className="p-3 rounded-lg bg-primary/10 text-primary">
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium">{bonus.title}</span>
                              <Badge variant="outline">{typeLabels[bonus.type]}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              от {bonus.business.name}
                            </p>
                            {bonus.description && (
                              <p className="text-sm">{bonus.description}</p>
                            )}
                            <div className="flex items-center gap-4 mt-3">
                              <span className="text-lg font-bold text-primary">
                                {bonus.value}
                              </span>
                              {bonus.code && (
                                <code className="px-2 py-1 bg-secondary rounded text-sm font-mono">
                                  {bonus.code}
                                </code>
                              )}
                            </div>
                            {bonus.expiresAt && (
                              <p className={cn(
                                "text-xs mt-2",
                                isExpiring ? "text-amber-600" : "text-muted-foreground"
                              )}>
                                Действует до: {format(new Date(bonus.expiresAt), "d MMMM yyyy", { locale: ru })}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {usedBonuses.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-3 text-muted-foreground">
                  Использованные ({usedBonuses.length})
                </h4>
                <div className="space-y-2 opacity-60">
                  {usedBonuses.map((bonus) => {
                    const Icon = typeIcons[bonus.type];
                    return (
                      <div
                        key={bonus.id}
                        className="p-3 rounded-lg border bg-secondary/30 flex items-center gap-3"
                      >
                        <Icon className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{bonus.title}</span>
                        <span className="text-xs text-muted-foreground ml-auto">
                          от {bonus.business.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
