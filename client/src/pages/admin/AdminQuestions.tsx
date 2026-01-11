import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageCircleQuestion, CheckCircle, XCircle, Trash2, Building2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import { Link } from "wouter";
import { AdminLayout } from "./AdminLayout";

type Question = {
  id: number;
  businessId: number;
  business?: { id: number; name: string };
  authorId: string;
  question: string;
  answer: string | null;
  answeredBy: string | null;
  status: "pending" | "approved" | "answered" | "rejected";
  isPublic: boolean;
  createdAt: string;
  answeredAt: string | null;
};

const statusOptions = [
  { value: "all", label: "Все" },
  { value: "pending", label: "На модерации" },
  { value: "approved", label: "Одобрены" },
  { value: "answered", label: "Отвечены" },
  { value: "rejected", label: "Отклонены" },
];

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "На модерации", variant: "secondary" },
  approved: { label: "Одобрен", variant: "default" },
  answered: { label: "Отвечен", variant: "outline" },
  rejected: { label: "Отклонён", variant: "destructive" },
};

export default function AdminQuestions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: questions, isLoading } = useQuery<Question[]>({
    queryKey: ['/api/admin/questions', statusFilter !== 'all' ? statusFilter : undefined],
    queryFn: async () => {
      const url = statusFilter !== 'all' 
        ? `/api/admin/questions?status=${statusFilter}`
        : '/api/admin/questions';
      const res = await fetch(url);
      return res.json();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await fetch(`/api/admin/questions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Ошибка при обновлении");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Статус обновлён" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/questions'] });
    },
    onError: (error: Error) => {
      toast({ title: "Ошибка", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/questions/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Ошибка при удалении");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Вопрос удалён" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/questions'] });
    },
    onError: (error: Error) => {
      toast({ title: "Ошибка", description: error.message, variant: "destructive" });
    },
  });

  const pendingCount = questions?.filter(q => q.status === "pending").length || 0;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold">Модерация вопросов</h1>
            <p className="text-muted-foreground">Управление вопросами пользователей</p>
          </div>
          <div className="flex items-center gap-3">
            {pendingCount > 0 && (
              <Badge variant="destructive" className="text-sm">
                {pendingCount} на модерации
              </Badge>
            )}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                <SelectValue placeholder="Фильтр по статусу" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : questions?.length === 0 ? (
          <Card className="p-12 text-center">
            <MessageCircleQuestion className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="font-medium mb-2">Нет вопросов</h3>
            <p className="text-muted-foreground text-sm">
              {statusFilter !== 'all' ? 'Нет вопросов с выбранным статусом' : 'Вопросы от пользователей появятся здесь'}
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {questions?.map((q) => (
              <Card key={q.id} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <Badge variant={statusLabels[q.status]?.variant || "secondary"}>
                        {statusLabels[q.status]?.label || q.status}
                      </Badge>
                      {q.business && (
                        <Link href={`/businesses/${q.business.id}`}>
                          <Badge variant="outline" className="gap-1 cursor-pointer hover:bg-secondary">
                            <Building2 className="w-3 h-3" />
                            {q.business.name}
                          </Badge>
                        </Link>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(q.createdAt), { addSuffix: true, locale: ru })}
                      </span>
                    </div>
                    
                    <p className="font-medium mb-2">{q.question}</p>
                    
                    {q.answer && (
                      <div className="bg-secondary/50 rounded-lg p-3 mt-3">
                        <p className="text-sm font-medium text-primary mb-1">Ответ компании:</p>
                        <p className="text-sm">{q.answer}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {q.status === "pending" && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1"
                          onClick={() => updateMutation.mutate({ id: q.id, status: "approved" })}
                          disabled={updateMutation.isPending}
                          data-testid={`button-approve-${q.id}`}
                        >
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          Одобрить
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1"
                          onClick={() => updateMutation.mutate({ id: q.id, status: "rejected" })}
                          disabled={updateMutation.isPending}
                          data-testid={`button-reject-${q.id}`}
                        >
                          <XCircle className="w-4 h-4 text-destructive" />
                          Отклонить
                        </Button>
                      </>
                    )}
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        if (confirm("Удалить этот вопрос?")) {
                          deleteMutation.mutate(q.id);
                        }
                      }}
                      disabled={deleteMutation.isPending}
                      data-testid={`button-delete-${q.id}`}
                    >
                      <Trash2 className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
