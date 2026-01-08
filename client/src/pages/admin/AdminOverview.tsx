import { useState } from 'react';
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Building2, MessageSquare, PenTool, Wallet, TrendingUp, Eye, UserPlus, Clock, CreditCard, BarChart3, History, Sparkles } from "lucide-react";
import { AdminLayout } from "./AdminLayout";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, LineChart, Line, Legend } from 'recharts';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';

interface AdminStats {
  totalUsers: number;
  totalBusinesses: number;
  totalReviews: number;
  totalAuthors: number;
  pendingWithdrawals: number;
  totalPaidOut: number;
  payouts?: {
    totalAmount: number;
    uniqueUsers: number;
    pendingAmount: number;
    pendingCount: number;
  };
  reviewAnalytics?: {
    newThisWeek: number;
    newThisMonth: number;
    older: number;
    forecastNextWeek: number;
    forecastNextMonth: number;
  };
}

interface DetailedStats {
  period: string;
  totals: {
    users: number;
    businesses: number;
    reviews: number;
    newUsers: number;
    newBusinesses: number;
    newReviews: number;
    visits: number;
    uniqueVisitors: number;
  };
  charts: {
    users: { date: string; count: number }[];
    businesses: { date: string; count: number }[];
    reviews: { date: string; count: number }[];
    visits: { date: string; count: number }[];
  };
}

export default function AdminOverview() {
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [activeMetric, setActiveMetric] = useState<'all' | 'users' | 'businesses' | 'reviews' | 'visits'>('all');

  const { data: stats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
  });

  const { data: detailedStats, isLoading: detailedLoading } = useQuery<DetailedStats>({
    queryKey: ['/api/admin/stats/detailed', period],
    queryFn: async () => {
      const res = await fetch(`/api/admin/stats/detailed?period=${period}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch detailed stats');
      return res.json();
    },
  });

  const isLoading = statsLoading || detailedLoading;

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-secondary rounded w-48" />
          <div className="grid grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-32 bg-secondary rounded-lg" />
            ))}
          </div>
          <div className="h-80 bg-secondary rounded-lg" />
        </div>
      </AdminLayout>
    );
  }

  const formatDate = (dateStr: string) => {
    if (dateStr.includes('-W')) {
      return `Нед ${dateStr.split('-W')[1]}`;
    }
    try {
      const parts = dateStr.split('-');
      if (parts.length === 2) {
        const months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
        return months[parseInt(parts[1]) - 1];
      }
      const date = parseISO(dateStr);
      return format(date, 'd MMM', { locale: ru });
    } catch {
      return dateStr;
    }
  };

  const combinedChartData = detailedStats?.charts?.users?.map((item, idx) => ({
    date: item.date,
    users: item.count,
    businesses: detailedStats.charts?.businesses?.[idx]?.count || 0,
    reviews: detailedStats.charts?.reviews?.[idx]?.count || 0,
    visits: detailedStats.charts?.visits?.[idx]?.count || 0,
  })) || [];

  const getPeriodLabel = () => {
    switch (period) {
      case 'week': return 'за неделю';
      case 'month': return 'за месяц';
      case 'year': return 'за год';
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-admin-title">Панель администратора</h1>
            <p className="text-muted-foreground">Детальная статистика платформы</p>
          </div>
          <Select value={period} onValueChange={(v) => setPeriod(v as 'week' | 'month' | 'year')}>
            <SelectTrigger className="w-40" data-testid="select-period">
              <Clock className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Неделя</SelectItem>
              <SelectItem value="month">Месяц</SelectItem>
              <SelectItem value="year">Год</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Всего пользователей"
            value={stats?.totalUsers || 0}
            subValue={`+${detailedStats?.totals.newUsers || 0} ${getPeriodLabel()}`}
            icon={<Users className="h-5 w-5" />}
            color="text-blue-500"
          />
          <StatCard
            title="Компании"
            value={stats?.totalBusinesses || 0}
            subValue={`+${detailedStats?.totals.newBusinesses || 0} ${getPeriodLabel()}`}
            icon={<Building2 className="h-5 w-5" />}
            color="text-green-500"
          />
          <StatCard
            title="Отзывы"
            value={stats?.totalReviews || 0}
            subValue={`+${detailedStats?.totals.newReviews || 0} ${getPeriodLabel()}`}
            icon={<MessageSquare className="h-5 w-5" />}
            color="text-purple-500"
          />
          <StatCard
            title="Посещения"
            value={detailedStats?.totals.visits || 0}
            subValue={`${detailedStats?.totals.uniqueVisitors || 0} уникальных`}
            icon={<Eye className="h-5 w-5" />}
            color="text-cyan-500"
          />
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            title="Авторы"
            value={stats?.totalAuthors || 0}
            icon={<PenTool className="h-5 w-5" />}
            color="text-orange-500"
          />
          <StatCard
            title="Ожидают выплаты"
            value={stats?.pendingWithdrawals || 0}
            icon={<Wallet className="h-5 w-5" />}
            color="text-yellow-500"
          />
          <StatCard
            title="Выплачено"
            value={`${(stats?.totalPaidOut || 0).toLocaleString()} руб`}
            icon={<TrendingUp className="h-5 w-5" />}
            color="text-emerald-500"
          />
        </div>

        {/* Payouts Analytics Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-emerald-500" />
              Аналитика выплат
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg">
                <div className="text-2xl font-bold text-emerald-600" data-testid="stat-total-paid-amount">
                  {(stats?.payouts?.totalAmount || 0).toLocaleString()} руб
                </div>
                <div className="text-sm text-muted-foreground">Выплачено всего</div>
              </div>
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                <div className="text-2xl font-bold text-blue-600" data-testid="stat-paid-users-count">
                  {stats?.payouts?.uniqueUsers || 0}
                </div>
                <div className="text-sm text-muted-foreground">Пользователей получили</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-950/30 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600" data-testid="stat-pending-amount">
                  {(stats?.payouts?.pendingAmount || 0).toLocaleString()} руб
                </div>
                <div className="text-sm text-muted-foreground">Ожидает выплаты</div>
              </div>
              <div className="text-center p-4 bg-orange-50 dark:bg-orange-950/30 rounded-lg">
                <div className="text-2xl font-bold text-orange-600" data-testid="stat-pending-count">
                  {stats?.payouts?.pendingCount || 0}
                </div>
                <div className="text-sm text-muted-foreground">Заявок на вывод</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reviews Analytics Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-purple-500" />
              Аналитика отзывов
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="text-center p-4 bg-green-50 dark:bg-green-950/30 rounded-lg">
                <div className="text-2xl font-bold text-green-600" data-testid="stat-reviews-week">
                  {stats?.reviewAnalytics?.newThisWeek || 0}
                </div>
                <div className="text-sm text-muted-foreground">За неделю</div>
              </div>
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                <div className="text-2xl font-bold text-blue-600" data-testid="stat-reviews-month">
                  {stats?.reviewAnalytics?.newThisMonth || 0}
                </div>
                <div className="text-sm text-muted-foreground">За месяц</div>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-950/30 rounded-lg">
                <div className="text-2xl font-bold text-gray-600" data-testid="stat-reviews-old">
                  {stats?.reviewAnalytics?.older || 0}
                </div>
                <div className="text-sm text-muted-foreground flex items-center justify-center gap-1">
                  <History className="h-3 w-3" /> Старые
                </div>
              </div>
              <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/30 rounded-lg border-2 border-dashed border-purple-200 dark:border-purple-800">
                <div className="text-2xl font-bold text-purple-600" data-testid="stat-forecast-week">
                  ~{stats?.reviewAnalytics?.forecastNextWeek || 0}
                </div>
                <div className="text-sm text-muted-foreground flex items-center justify-center gap-1">
                  <Sparkles className="h-3 w-3" /> Прогноз неделя
                </div>
              </div>
              <div className="text-center p-4 bg-violet-50 dark:bg-violet-950/30 rounded-lg border-2 border-dashed border-violet-200 dark:border-violet-800">
                <div className="text-2xl font-bold text-violet-600" data-testid="stat-forecast-month">
                  ~{stats?.reviewAnalytics?.forecastNextMonth || 0}
                </div>
                <div className="text-sm text-muted-foreground flex items-center justify-center gap-1">
                  <Sparkles className="h-3 w-3" /> Прогноз месяц
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Charts Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Динамика показателей</CardTitle>
              <Tabs value={activeMetric} onValueChange={(v) => setActiveMetric(v as typeof activeMetric)}>
                <TabsList>
                  <TabsTrigger value="all" data-testid="tab-all">Все</TabsTrigger>
                  <TabsTrigger value="users" data-testid="tab-users">Пользователи</TabsTrigger>
                  <TabsTrigger value="businesses" data-testid="tab-businesses">Компании</TabsTrigger>
                  <TabsTrigger value="reviews" data-testid="tab-reviews">Отзывы</TabsTrigger>
                  <TabsTrigger value="visits" data-testid="tab-visits">Посещения</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {activeMetric === 'all' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={combinedChartData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="date" tickFormatter={formatDate} className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip 
                      labelFormatter={formatDate}
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="users" name="Пользователи" stroke="#3b82f6" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="businesses" name="Компании" stroke="#22c55e" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="reviews" name="Отзывы" stroke="#a855f7" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="visits" name="Посещения" stroke="#06b6d4" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={combinedChartData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="date" tickFormatter={formatDate} className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip 
                      labelFormatter={formatDate}
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey={activeMetric}
                      name={
                        activeMetric === 'users' ? 'Пользователи' :
                        activeMetric === 'businesses' ? 'Компании' :
                        activeMetric === 'reviews' ? 'Отзывы' : 'Посещения'
                      }
                      stroke={
                        activeMetric === 'users' ? '#3b82f6' :
                        activeMetric === 'businesses' ? '#22c55e' :
                        activeMetric === 'reviews' ? '#a855f7' : '#06b6d4'
                      }
                      fill={
                        activeMetric === 'users' ? '#3b82f620' :
                        activeMetric === 'businesses' ? '#22c55e20' :
                        activeMetric === 'reviews' ? '#a855f720' : '#06b6d420'
                      }
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Bar Chart for comparisons */}
        <Card>
          <CardHeader>
            <CardTitle>Сравнительная статистика {getPeriodLabel()}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { name: 'Пользователи', value: detailedStats?.totals.newUsers || 0, fill: '#3b82f6' },
                  { name: 'Компании', value: detailedStats?.totals.newBusinesses || 0, fill: '#22c55e' },
                  { name: 'Отзывы', value: detailedStats?.totals.newReviews || 0, fill: '#a855f7' },
                  { name: 'Посещения', value: detailedStats?.totals.visits || 0, fill: '#06b6d4' },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="name" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="value" name="Количество" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

function StatCard({ title, value, subValue, icon, color }: { 
  title: string; 
  value: string | number; 
  subValue?: string;
  icon: React.ReactNode; 
  color: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={color}>{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold" data-testid={`stat-${title.toLowerCase().replace(/\s/g, '-')}`}>{value}</div>
        {subValue && (
          <p className="text-xs text-muted-foreground mt-1">{subValue}</p>
        )}
      </CardContent>
    </Card>
  );
}
