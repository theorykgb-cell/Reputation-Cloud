import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Building2, MessageSquare, PenTool, Wallet, TrendingUp } from "lucide-react";
import { AdminLayout } from "./AdminLayout";

interface AdminStats {
  totalUsers: number;
  totalBusinesses: number;
  totalReviews: number;
  totalAuthors: number;
  pendingWithdrawals: number;
  totalPaidOut: number;
}

export default function AdminOverview() {
  const { data: stats, isLoading } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
  });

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
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-admin-title">Панель администратора</h1>
          <p className="text-muted-foreground">Общая статистика платформы</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            title="Пользователи"
            value={stats?.totalUsers || 0}
            icon={<Users className="h-5 w-5" />}
            color="text-blue-500"
          />
          <StatCard
            title="Бизнесы"
            value={stats?.totalBusinesses || 0}
            icon={<Building2 className="h-5 w-5" />}
            color="text-green-500"
          />
          <StatCard
            title="Отзывы"
            value={stats?.totalReviews || 0}
            icon={<MessageSquare className="h-5 w-5" />}
            color="text-purple-500"
          />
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
      </div>
    </AdminLayout>
  );
}

function StatCard({ title, value, icon, color }: { title: string; value: string | number; icon: React.ReactNode; color: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={color}>{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold" data-testid={`stat-${title.toLowerCase().replace(/\s/g, '-')}`}>{value}</div>
      </CardContent>
    </Card>
  );
}
