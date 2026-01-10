import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Brain, 
  Lightbulb, 
  TrendingUp, 
  AlertTriangle, 
  BarChart2, 
  RefreshCw,
  CheckCircle,
  Eye,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BusinessInsight {
  id: number;
  businessId: number;
  type: "pattern" | "recommendation" | "trend" | "alert" | "comparison";
  category: string | null;
  title: string;
  description: string;
  severity: "low" | "medium" | "high";
  actionable: boolean;
  suggestedAction: string | null;
  affectedReviews: number;
  percentageOfTotal: number | null;
  isRead: boolean;
  isActioned: boolean;
  createdAt: string;
}

interface AIInsightsProps {
  businessId: number;
}

const typeIcons = {
  pattern: Brain,
  recommendation: Lightbulb,
  trend: TrendingUp,
  alert: AlertTriangle,
  comparison: BarChart2,
};

const typeLabels = {
  pattern: "Паттерн",
  recommendation: "Рекомендация",
  trend: "Тренд",
  alert: "Важно",
  comparison: "Сравнение",
};

const severityColors = {
  low: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  medium: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  high: "bg-red-500/10 text-red-600 border-red-500/20",
};

export function AIInsights({ businessId }: AIInsightsProps) {
  const { toast } = useToast();

  const { data, isLoading, refetch } = useQuery<{ insights: BusinessInsight[]; unreadCount: number }>({
    queryKey: ["/api/businesses", businessId, "insights"],
  });

  const generateMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/businesses/${businessId}/insights/generate`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/businesses", businessId, "insights"] });
      toast({
        title: "Анализ завершён",
        description: "Новые инсайты сгенерированы на основе отзывов",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось сгенерировать инсайты",
        variant: "destructive",
      });
    },
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number) => apiRequest("PATCH", `/api/insights/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/businesses", businessId, "insights"] });
    },
  });

  const markActionedMutation = useMutation({
    mutationFn: (id: number) => apiRequest("PATCH", `/api/insights/${id}/action`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/businesses", businessId, "insights"] });
      toast({
        title: "Отмечено как выполненное",
      });
    },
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

  const insights = data?.insights || [];
  const unreadCount = data?.unreadCount || 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            AI-аналитика
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2">
                {unreadCount} новых
              </Badge>
            )}
          </CardTitle>
          <CardDescription>
            Автоматические инсайты на основе анализа отзывов
          </CardDescription>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => generateMutation.mutate()}
          disabled={generateMutation.isPending}
          data-testid="button-generate-insights"
        >
          {generateMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          Обновить анализ
        </Button>
      </CardHeader>
      <CardContent>
        {insights.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Пока нет инсайтов.</p>
            <p className="text-sm mt-2">
              Нажмите «Обновить анализ» для генерации инсайтов на основе отзывов.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {insights.map((insight) => {
              const Icon = typeIcons[insight.type];
              return (
                <div
                  key={insight.id}
                  className={cn(
                    "p-4 rounded-lg border transition-all",
                    !insight.isRead && "bg-primary/5 border-primary/20",
                    insight.isActioned && "opacity-60"
                  )}
                  onClick={() => !insight.isRead && markReadMutation.mutate(insight.id)}
                  data-testid={`card-insight-${insight.id}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className={cn(
                        "p-2 rounded-lg",
                        severityColors[insight.severity]
                      )}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{insight.title}</h4>
                          <Badge variant="outline" className="text-xs">
                            {typeLabels[insight.type]}
                          </Badge>
                          {!insight.isRead && (
                            <Badge variant="secondary" className="text-xs">
                              Новый
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {insight.description}
                        </p>
                        {insight.suggestedAction && (
                          <div className="bg-secondary/50 p-3 rounded-md mt-2">
                            <p className="text-sm font-medium flex items-center gap-2">
                              <Lightbulb className="h-4 w-4 text-amber-500" />
                              Рекомендация:
                            </p>
                            <p className="text-sm mt-1">{insight.suggestedAction}</p>
                          </div>
                        )}
                        <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                          {insight.affectedReviews > 0 && (
                            <span>Затронуто отзывов: {insight.affectedReviews}</span>
                          )}
                          {insight.percentageOfTotal && (
                            <span>{insight.percentageOfTotal.toFixed(0)}% от всех отзывов</span>
                          )}
                        </div>
                      </div>
                    </div>
                    {insight.actionable && !insight.isActioned && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          markActionedMutation.mutate(insight.id);
                        }}
                        data-testid={`button-action-insight-${insight.id}`}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Выполнено
                      </Button>
                    )}
                    {insight.isActioned && (
                      <Badge variant="secondary" className="text-green-600">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Выполнено
                      </Badge>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
