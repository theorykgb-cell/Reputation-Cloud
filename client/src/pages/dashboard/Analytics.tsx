import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useReviewTrends, useBusinessAnalytics } from "@/hooks/use-business";
import { useCurrentBusiness } from "@/hooks/use-current-business";
import { 
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { motion } from "framer-motion";
import { 
  TrendingUp, TrendingDown, Star, MessageSquare, ThumbsUp, 
  Calendar, BarChart3, PieChartIcon, Activity, Building2
} from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

const COLORS = {
  positive: '#22c55e',
  neutral: '#94a3b8',
  negative: '#ef4444',
  primary: '#0d9488',
  accent: '#a855f7',
};

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4 }
};

export default function Analytics() {
  const { business, isLoading: businessLoading } = useCurrentBusiness();
  const [period, setPeriod] = useState('30d');
  const businessId = business?.id || 0;
  const { data: trends, isLoading: trendsLoading } = useReviewTrends(businessId, period);
  const { data: analytics } = useBusinessAnalytics(businessId);
  const isLoading = businessLoading || trendsLoading;

  if (!business) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Building2 className="h-16 w-16 text-muted-foreground mb-6" />
        <h2 className="text-2xl font-bold mb-2">Нет зарегистрированного бизнеса</h2>
        <p className="text-muted-foreground mb-6 max-w-md">
          Чтобы просматривать аналитику, сначала создайте профиль бизнеса.
        </p>
        <Link href="/dashboard/settings">
          <Button size="lg">Создать бизнес</Button>
        </Link>
      </div>
    );
  }

  const formatDate = (dateStr: string) => {
    try {
      return format(new Date(dateStr), 'd MMM', { locale: ru });
    } catch {
      return dateStr;
    }
  };

  const sentimentPieData = analytics ? [
    { name: 'Позитивные', value: analytics.sentimentBreakdown.positive || 0, color: COLORS.positive },
    { name: 'Нейтральные', value: analytics.sentimentBreakdown.neutral || 0, color: COLORS.neutral },
    { name: 'Негативные', value: analytics.sentimentBreakdown.negative || 0, color: COLORS.negative },
  ].filter(d => d.value > 0) : [];

  return (
    <div className="space-y-8">
      <motion.div {...fadeInUp} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Аналитика отзывов</h1>
          <p className="text-muted-foreground">Визуализация трендов и показателей репутации</p>
        </div>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-[180px]" data-testid="select-period">
            <Calendar className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Последние 7 дней</SelectItem>
            <SelectItem value="30d">Последние 30 дней</SelectItem>
            <SelectItem value="90d">Последние 90 дней</SelectItem>
            <SelectItem value="365d">Последний год</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Summary Cards */}
      <motion.div {...fadeInUp} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard
          title="Всего отзывов"
          value={trends?.summary.totalReviews || analytics?.totalReviews || 0}
          icon={<MessageSquare className="h-5 w-5 text-primary" />}
          trend={12}
        />
        <SummaryCard
          title="Средний рейтинг"
          value={trends?.summary.averageRating || analytics?.averageRating || 0}
          icon={<Star className="h-5 w-5 text-yellow-500" />}
          suffix="/5"
        />
        <SummaryCard
          title="Позитивных"
          value={`${trends?.summary.positivePercent || 0}%`}
          icon={<ThumbsUp className="h-5 w-5 text-green-500" />}
        />
        <SummaryCard
          title="NPS"
          value={analytics?.nps || 0}
          icon={<Activity className="h-5 w-5 text-accent" />}
        />
      </motion.div>

      {/* Review Volume Chart */}
      <motion.div {...fadeInUp} transition={{ delay: 0.1 }}>
        <Card className="glass-card border-0">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Объем отзывов по времени
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">Количество новых отзывов за период</p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              {isLoading ? (
                <div className="h-full flex items-center justify-center">
                  <div className="shimmer w-full h-full rounded-lg" />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trends?.reviewVolume || []}>
                    <defs>
                      <linearGradient id="colorReviews" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={formatDate}
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '12px', 
                        border: 'none', 
                        boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                        background: 'hsl(var(--card))'
                      }}
                      labelFormatter={(label) => formatDate(label as string)}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="reviews" 
                      name="Отзывы"
                      stroke={COLORS.primary} 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorReviews)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Sentiment Trends */}
        <motion.div {...fadeInUp} transition={{ delay: 0.2 }}>
          <Card className="glass-card border-0 h-full">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Тренды настроений
              </CardTitle>
              <p className="text-sm text-muted-foreground">Динамика позитивных, нейтральных и негативных отзывов</p>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trends?.sentimentTrends || []}>
                    <defs>
                      <linearGradient id="colorPositive" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.positive} stopOpacity={0.4}/>
                        <stop offset="95%" stopColor={COLORS.positive} stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorNeutral" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.neutral} stopOpacity={0.4}/>
                        <stop offset="95%" stopColor={COLORS.neutral} stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorNegative" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.negative} stopOpacity={0.4}/>
                        <stop offset="95%" stopColor={COLORS.negative} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={formatDate}
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}
                      labelFormatter={(label) => formatDate(label as string)}
                    />
                    <Legend />
                    <Area type="monotone" dataKey="positive" name="Позитивные" stackId="1" stroke={COLORS.positive} fill="url(#colorPositive)" />
                    <Area type="monotone" dataKey="neutral" name="Нейтральные" stackId="1" stroke={COLORS.neutral} fill="url(#colorNeutral)" />
                    <Area type="monotone" dataKey="negative" name="Негативные" stackId="1" stroke={COLORS.negative} fill="url(#colorNegative)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Rating Distribution */}
        <motion.div {...fadeInUp} transition={{ delay: 0.25 }}>
          <Card className="glass-card border-0 h-full">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5 text-yellow-500" />
                Распределение оценок
              </CardTitle>
              <p className="text-sm text-muted-foreground">Сколько отзывов с каждой оценкой</p>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trends?.ratingDistribution || []} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                    <YAxis 
                      type="category" 
                      dataKey="rating" 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `${value} звезд`}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}
                      formatter={(value: number) => [`${value} отзывов`, 'Количество']}
                    />
                    <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                      {(trends?.ratingDistribution || []).map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.rating >= 4 ? COLORS.positive : entry.rating === 3 ? COLORS.neutral : COLORS.negative}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Sentiment Pie */}
        <motion.div {...fadeInUp} transition={{ delay: 0.3 }}>
          <Card className="glass-card border-0">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <PieChartIcon className="h-5 w-5 text-accent" />
                Общее распределение настроений
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[280px] flex items-center justify-center">
                {sentimentPieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sentimentPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={4}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {sentimentPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}
                        formatter={(value: number) => [`${value} отзывов`, '']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center text-muted-foreground">
                    <PieChartIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>Нет данных для отображения</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Cumulative Growth */}
        <motion.div {...fadeInUp} transition={{ delay: 0.35 }}>
          <Card className="glass-card border-0">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Накопительный рост отзывов
              </CardTitle>
              <p className="text-sm text-muted-foreground">Общее количество отзывов за период</p>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trends?.reviewVolume || []}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={formatDate}
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}
                      labelFormatter={(label) => formatDate(label as string)}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="cumulative" 
                      name="Всего отзывов"
                      stroke={COLORS.accent} 
                      strokeWidth={3}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Average Rating Trend */}
      <motion.div {...fadeInUp} transition={{ delay: 0.4 }}>
        <Card className="glass-card border-0">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              Динамика среднего рейтинга
            </CardTitle>
            <p className="text-sm text-muted-foreground">Как менялся средний рейтинг со временем</p>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trends?.reviewVolume?.filter(d => d.cumulative > 0) || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={formatDate}
                    axisLine={false} 
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    domain={[0, 5]}
                    axisLine={false} 
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}
                    labelFormatter={(label) => formatDate(label as string)}
                    formatter={(value: number) => [value.toFixed(2), 'Средний рейтинг']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="avgRating" 
                    name="Средний рейтинг"
                    stroke="#eab308" 
                    strokeWidth={3}
                    dot={{ fill: '#eab308', r: 3 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function SummaryCard({ 
  title, 
  value, 
  icon, 
  trend, 
  suffix 
}: { 
  title: string; 
  value: string | number; 
  icon: React.ReactNode; 
  trend?: number;
  suffix?: string;
}) {
  return (
    <Card className="glass-card border-0">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-muted-foreground">{title}</span>
          <div className="p-2 rounded-xl bg-secondary/50">{icon}</div>
        </div>
        <div className="flex items-end justify-between gap-2">
          <span className="text-2xl font-bold">{value}{suffix}</span>
          {trend !== undefined && (
            <div className={`flex items-center text-xs font-medium px-2 py-1 rounded-full ${
              trend >= 0 ? 'text-green-600 bg-green-100 dark:bg-green-900/30' : 'text-red-600 bg-red-100 dark:bg-red-900/30'
            }`}>
              {trend >= 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
              {trend >= 0 ? '+' : ''}{trend}%
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
