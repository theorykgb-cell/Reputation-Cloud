import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  BarChart2,
  Loader2,
  Calendar
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Area,
  AreaChart
} from "recharts";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface ReputationTrend {
  id: number;
  businessId: number;
  date: string;
  averageRating: number;
  reviewCount: number;
  positivePercentage: number | null;
  negativePercentage: number | null;
  npsScore: number | null;
  responseRate: number | null;
  avgResponseTime: number | null;
}

interface ReputationTrendsProps {
  businessId: number;
}

export function ReputationTrends({ businessId }: ReputationTrendsProps) {
  const { data, isLoading } = useQuery<{ trends: ReputationTrend[] }>({
    queryKey: ["/api/businesses", businessId, "trends"],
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

  const trends = data?.trends || [];

  if (trends.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart2 className="h-5 w-5 text-primary" />
            Динамика репутации
          </CardTitle>
          <CardDescription>
            Отслеживайте изменения рейтинга и отзывов во времени
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <BarChart2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Пока недостаточно данных для анализа.</p>
            <p className="text-sm mt-2">
              История репутации будет доступна после накопления статистики.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const chartData = trends.map(t => ({
    date: format(new Date(t.date), "d MMM", { locale: ru }),
    rating: t.averageRating,
    reviews: t.reviewCount,
    positive: t.positivePercentage,
    nps: t.npsScore,
  }));

  const latestTrend = trends[trends.length - 1];
  const previousTrend = trends.length > 1 ? trends[trends.length - 2] : null;

  const ratingChange = previousTrend 
    ? latestTrend.averageRating - previousTrend.averageRating 
    : 0;
  
  const reviewsChange = previousTrend
    ? latestTrend.reviewCount - previousTrend.reviewCount
    : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart2 className="h-5 w-5 text-primary" />
          Динамика репутации
        </CardTitle>
        <CardDescription>
          Изменение рейтинга и количества отзывов за последний месяц
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <MetricCard
            label="Средний рейтинг"
            value={latestTrend.averageRating.toFixed(1)}
            change={ratingChange}
            changeLabel={ratingChange > 0 ? "рост" : ratingChange < 0 ? "падение" : "без изменений"}
          />
          <MetricCard
            label="Новых отзывов"
            value={latestTrend.reviewCount.toString()}
            change={reviewsChange}
            changeLabel={reviewsChange > 0 ? "больше" : reviewsChange < 0 ? "меньше" : "как обычно"}
          />
          {latestTrend.positivePercentage !== null && (
            <MetricCard
              label="Позитивных"
              value={`${latestTrend.positivePercentage.toFixed(0)}%`}
              subtitle="отзывов"
            />
          )}
          {latestTrend.npsScore !== null && (
            <MetricCard
              label="NPS"
              value={latestTrend.npsScore.toString()}
              subtitle="индекс лояльности"
            />
          )}
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorRating" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                className="fill-muted-foreground"
              />
              <YAxis 
                domain={[1, 5]}
                tick={{ fontSize: 12 }}
                className="fill-muted-foreground"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
              />
              <Area
                type="monotone"
                dataKey="rating"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorRating)"
                name="Рейтинг"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function MetricCard({
  label,
  value,
  change,
  changeLabel,
  subtitle,
}: {
  label: string;
  value: string;
  change?: number;
  changeLabel?: string;
  subtitle?: string;
}) {
  return (
    <div className="p-4 bg-secondary/50 rounded-lg">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
      {change !== undefined && (
        <div className="flex items-center gap-1 mt-1">
          {change > 0 ? (
            <TrendingUp className="h-3 w-3 text-green-500" />
          ) : change < 0 ? (
            <TrendingDown className="h-3 w-3 text-red-500" />
          ) : (
            <Minus className="h-3 w-3 text-muted-foreground" />
          )}
          <span className={cn(
            "text-xs",
            change > 0 && "text-green-500",
            change < 0 && "text-red-500",
            change === 0 && "text-muted-foreground"
          )}>
            {changeLabel}
          </span>
        </div>
      )}
      {subtitle && (
        <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
      )}
    </div>
  );
}
