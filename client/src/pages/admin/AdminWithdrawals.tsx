import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, XCircle, Clock } from "lucide-react";
import { AdminLayout } from "./AdminLayout";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { useState } from "react";
import type { WithdrawalRequest, Author } from "@shared/schema";

export default function AdminWithdrawals() {
  const { toast } = useToast();
  
  const { data: withdrawals, isLoading } = useQuery<(WithdrawalRequest & { author?: Author })[]>({
    queryKey: ['/api/admin/withdrawals'],
  });

  const processWithdrawalMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      return apiRequest('PATCH', `/api/admin/withdrawals/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/withdrawals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({ title: "Статус выплаты обновлен" });
    },
  });

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-secondary rounded w-48" />
          {[1, 2, 3].map(i => <div key={i} className="h-32 bg-secondary rounded-lg" />)}
        </div>
      </AdminLayout>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <Badge variant="default" className="bg-green-500">Выполнено</Badge>;
      case 'pending': return <Badge variant="secondary">Ожидает</Badge>;
      case 'processing': return <Badge variant="outline">В обработке</Badge>;
      case 'rejected': return <Badge variant="destructive">Отклонено</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const pendingWithdrawals = withdrawals?.filter(w => w.status === 'pending' || w.status === 'processing') || [];
  const completedWithdrawals = withdrawals?.filter(w => w.status === 'completed' || w.status === 'rejected') || [];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-withdrawals-title">Управление выплатами</h1>
          <p className="text-muted-foreground">Ожидают обработки: {pendingWithdrawals.length}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Ожидающие выплаты</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingWithdrawals.map((withdrawal) => (
                <WithdrawalRow key={withdrawal.id} withdrawal={withdrawal} onProcess={processWithdrawalMutation.mutate} />
              ))}
              {pendingWithdrawals.length === 0 && (
                <p className="text-center text-muted-foreground py-8">Нет ожидающих выплат</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>История выплат</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {completedWithdrawals.map((withdrawal) => (
                <div key={withdrawal.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`row-withdrawal-${withdrawal.id}`}>
                  <div>
                    <p className="font-medium">{withdrawal.amount.toLocaleString()} руб</p>
                    <p className="text-sm text-muted-foreground">{withdrawal.paymentDetails}</p>
                    <p className="text-xs text-muted-foreground">
                      {withdrawal.createdAt && format(new Date(withdrawal.createdAt), 'dd MMM yyyy, HH:mm', { locale: ru })}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    {getStatusBadge(withdrawal.status)}
                    {withdrawal.adminNote && (
                      <p className="text-sm text-muted-foreground max-w-xs truncate">{withdrawal.adminNote}</p>
                    )}
                  </div>
                </div>
              ))}
              {completedWithdrawals.length === 0 && (
                <p className="text-center text-muted-foreground py-8">История пуста</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

function WithdrawalRow({ withdrawal, onProcess }: { withdrawal: WithdrawalRequest & { author?: Author }; onProcess: (params: { id: number; data: any }) => void }) {
  const [adminNote, setAdminNote] = useState('');

  return (
    <div className="p-4 border rounded-lg" data-testid={`row-pending-${withdrawal.id}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-bold text-lg">{withdrawal.amount.toLocaleString()} руб</p>
          <p className="text-sm text-muted-foreground">Баланс автора: {withdrawal.author?.balance.toLocaleString()} руб</p>
          <p className="text-xs text-muted-foreground mt-1">
            {withdrawal.createdAt && format(new Date(withdrawal.createdAt), 'dd MMM yyyy, HH:mm', { locale: ru })}
          </p>
        </div>
        <Badge variant="secondary">
          <Clock className="h-3 w-3 mr-1" />
          Ожидает
        </Badge>
      </div>
      
      <div className="bg-secondary/50 p-3 rounded-md mb-3">
        <p className="text-sm font-medium mb-1">Реквизиты для выплаты:</p>
        <p className="text-sm">{withdrawal.paymentDetails}</p>
      </div>

      <div className="mb-3">
        <Textarea
          placeholder="Комментарий администратора (опционально)"
          value={adminNote}
          onChange={(e) => setAdminNote(e.target.value)}
          className="text-sm"
          data-testid={`textarea-note-${withdrawal.id}`}
        />
      </div>

      <div className="flex gap-3">
        <Button
          onClick={() => onProcess({ id: withdrawal.id, data: { status: 'completed', adminNote } })}
          className="flex-1"
          data-testid={`button-approve-${withdrawal.id}`}
        >
          <CheckCircle className="h-4 w-4 mr-2" />
          Подтвердить выплату
        </Button>
        <Button
          variant="destructive"
          onClick={() => onProcess({ id: withdrawal.id, data: { status: 'rejected', adminNote } })}
          className="flex-1"
          data-testid={`button-reject-${withdrawal.id}`}
        >
          <XCircle className="h-4 w-4 mr-2" />
          Отклонить
        </Button>
      </div>
    </div>
  );
}
