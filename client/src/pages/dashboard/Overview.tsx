import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useBusinessAnalytics } from "@/hooks/use-business";
import { useCurrentBusiness } from "@/hooks/use-current-business";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ArrowUpRight, MessageSquare, Star, Users, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function Overview() {
  const { business } = useCurrentBusiness();
  const { data: analytics } = useBusinessAnalytics(business?.id || 0);

  if (!business) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Building2 className="h-16 w-16 text-muted-foreground mb-6" />
        <h2 className="text-2xl font-bold mb-2">Нет зарегистрированного бизнеса</h2>
        <p className="text-muted-foreground mb-6 max-w-md">
          Чтобы начать управлять репутацией, создайте профиль вашего бизнеса.
        </p>
        <Link href="/dashboard/settings">
          <Button size="lg">Создать бизнес</Button>
        </Link>
      </div>
    );
  }

  const sentimentData = analytics ? [
    { name: 'Позитивные', value: analytics.sentimentBreakdown.positive || 0, color: '#22c55e' },
    { name: 'Нейтральные', value: analytics.sentimentBreakdown.neutral || 0, color: '#94a3b8' },
    { name: 'Негативные', value: analytics.sentimentBreakdown.negative || 0, color: '#ef4444' },
  ] : [];

  const getMainInsight = () => {
    if (!analytics || analytics.totalReviews === 0) {
      return 'Начните собирать отзывы';
    }
    const positivePercent = Math.round((analytics.sentimentBreakdown.positive / analytics.totalReviews) * 100);
    if (analytics.sentimentBreakdown.positive > analytics.sentimentBreakdown.negative) {
      return `${positivePercent}% положительных отзывов`;
    }
    return `${analytics.sentimentBreakdown.negative} негативных отзывов требуют внимания`;
  };

  const getStats = () => {
    if (!analytics) return 'Данные загружаются...';
    return `${analytics.sentimentBreakdown.positive} позитивных, ${analytics.sentimentBreakdown.neutral} нейтральных, ${analytics.sentimentBreakdown.negative} негативных`;
  };

  const getTip = () => {
    if (!analytics) return 'Продолжайте собирать отзывы для улучшения репутации';
    if (analytics.nps < 50) {
      return 'Рекомендуем отвечать на отзывы быстрее для повышения NPS';
    }
    if (analytics.averageRating >= 4.5) {
      return 'Отличная работа! Ваш рейтинг на высоком уровне';
    }
    return 'Продолжайте собирать отзывы для улучшения репутации';
  };

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-foreground">Обзор дашборда</h1>
        <p className="text-muted-foreground">Добро пожаловать! Вот что происходит с вашим бизнесом сегодня.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <KPICard 
          title="Всего отзывов" 
          value={analytics?.totalReviews || 0} 
          icon={<MessageSquare className="h-5 w-5 text-blue-500" />}
          trend={`${analytics?.totalReviews || 0} всего`}
        />
        <KPICard 
          title="Средний рейтинг" 
          value={analytics?.averageRating?.toFixed(1) || "0.0"} 
          icon={<Star className="h-5 w-5 text-yellow-500" />}
          trend={analytics?.averageRating ? (analytics.averageRating >= 4 ? "Хорошо" : "Можно улучшить") : "Нет данных"}
        />
        <KPICard 
          title="Индекс NPS" 
          value={analytics?.nps || 0} 
          icon={<Users className="h-5 w-5 text-purple-500" />}
          trend={analytics?.nps ? (analytics.nps >= 50 ? "Отлично" : analytics.nps >= 0 ? "Хорошо" : "Требует внимания") : "Нет данных"}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="shadow-sm border-border/60">
          <CardHeader>
            <CardTitle>Анализ настроений</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sentimentData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip 
                    cursor={{fill: 'transparent'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {sentimentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary to-primary/90 text-primary-foreground border-none shadow-lg shadow-primary/20">
          <CardHeader>
            <CardTitle className="text-white">Инсайты репутации</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h4 className="font-medium text-white/80 mb-1">Главное</h4>
                <p className="text-2xl font-bold">{getMainInsight()}</p>
              </div>
              <div>
                <h4 className="font-medium text-white/80 mb-1">Статистика</h4>
                <p className="text-lg">{getStats()}</p>
              </div>
              <div className="pt-4">
                <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                  <p className="text-sm font-medium mb-2">Совет</p>
                  <p className="text-sm text-white/90 italic">{getTip()}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function KPICard({ title, value, icon, trend }: { title: string, value: string | number, icon: React.ReactNode, trend: string }) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="p-2 bg-secondary rounded-lg">{icon}</div>
        </div>
        <div className="flex items-end justify-between">
          <h3 className="text-3xl font-bold">{value}</h3>
          <div className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
            <ArrowUpRight size={14} className="mr-1" />
            {trend}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
