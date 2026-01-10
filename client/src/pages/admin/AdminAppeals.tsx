import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { AdminLayout } from "./AdminLayout";
import { 
  MessageSquare, 
  Clock, 
  Loader2,
  Mail
} from "lucide-react";
import type { ReviewAppeal } from "@shared/schema";

const STATUS_LABELS: Record<string, string> = {
  open: "Открыта",
  in_review: "На рассмотрении",
  resolved: "Решена",
};

const STATUS_COLORS: Record<string, string> = {
  open: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  in_review: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  resolved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
};

export default function AdminAppeals() {
  const { toast } = useToast();
  const [selectedAppeal, setSelectedAppeal] = useState<ReviewAppeal | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [newStatus, setNewStatus] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: appeals = [], isLoading } = useQuery<ReviewAppeal[]>({
    queryKey: ['/api/admin/appeals'],
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status, adminNotes }: { id: number; status: string; adminNotes: string }) => {
      return apiRequest('PATCH', `/api/admin/appeals/${id}`, { status, adminNotes });
    },
    onSuccess: async () => {
      toast({ title: "Апелляция обновлена" });
      await queryClient.invalidateQueries({ queryKey: ['/api/admin/appeals'] });
      await queryClient.refetchQueries({ queryKey: ['/api/admin/appeals'] });
      setSelectedAppeal(null);
    },
    onError: () => {
      toast({ title: "Ошибка", description: "Не удалось обновить апелляцию", variant: "destructive" });
    },
  });

  const handleOpenAppeal = (appeal: ReviewAppeal) => {
    setSelectedAppeal(appeal);
    setAdminNotes(appeal.adminNotes || "");
    setNewStatus(appeal.status);
  };

  const handleSave = () => {
    if (!selectedAppeal) return;
    updateMutation.mutate({
      id: selectedAppeal.id,
      status: newStatus,
      adminNotes,
    });
  };

  const filteredAppeals = statusFilter === 'all' 
    ? appeals 
    : appeals.filter(a => a.status === statusFilter);

  const stats = {
    total: appeals.length,
    open: appeals.filter(a => a.status === 'open').length,
    inReview: appeals.filter(a => a.status === 'in_review').length,
    resolved: appeals.filter(a => a.status === 'resolved').length,
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Апелляции</h1>
          <p className="text-muted-foreground">Управление апелляциями на решения по отзывам</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{stats.total}</div>
            <div className="text-sm text-muted-foreground">Всего</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.open}</div>
            <div className="text-sm text-muted-foreground">Открытые</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.inReview}</div>
            <div className="text-sm text-muted-foreground">На рассмотрении</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{stats.resolved}</div>
            <div className="text-sm text-muted-foreground">Решены</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={statusFilter} onValueChange={setStatusFilter}>
        <TabsList>
          <TabsTrigger value="all">Все</TabsTrigger>
          <TabsTrigger value="open">Открытые</TabsTrigger>
          <TabsTrigger value="in_review">На рассмотрении</TabsTrigger>
          <TabsTrigger value="resolved">Решённые</TabsTrigger>
        </TabsList>

        <TabsContent value={statusFilter} className="mt-4">
          {filteredAppeals.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Нет апелляций</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredAppeals.map((appeal) => (
                <Card key={appeal.id} className="hover-elevate cursor-pointer" onClick={() => handleOpenAppeal(appeal)}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={STATUS_COLORS[appeal.status]}>
                            {STATUS_LABELS[appeal.status]}
                          </Badge>
                          {appeal.reviewId && (
                            <Badge variant="outline">Отзыв #{appeal.reviewId}</Badge>
                          )}
                        </div>
                        <p className="text-sm line-clamp-2 mb-2">{appeal.reason}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {appeal.contactEmail}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {appeal.createdAt && format(new Date(appeal.createdAt), "d MMM yyyy, HH:mm", { locale: ru })}
                          </span>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" data-testid={`button-view-appeal-${appeal.id}`}>
                        Открыть
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedAppeal} onOpenChange={(open) => !open && setSelectedAppeal(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Апелляция #{selectedAppeal?.id}</DialogTitle>
          </DialogHeader>
          
          {selectedAppeal && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-muted-foreground mb-1">Статус</div>
                  <Badge className={STATUS_COLORS[selectedAppeal.status]}>
                    {STATUS_LABELS[selectedAppeal.status]}
                  </Badge>
                </div>
                <div>
                  <div className="text-muted-foreground mb-1">Дата создания</div>
                  <div>{selectedAppeal.createdAt && format(new Date(selectedAppeal.createdAt), "d MMMM yyyy, HH:mm", { locale: ru })}</div>
                </div>
              </div>

              {selectedAppeal.reviewId && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">ID отзыва</div>
                  <Badge variant="outline">{selectedAppeal.reviewId}</Badge>
                </div>
              )}

              <div>
                <div className="text-sm text-muted-foreground mb-1">Email для связи</div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <a href={`mailto:${selectedAppeal.contactEmail}`} className="text-primary hover:underline">
                    {selectedAppeal.contactEmail}
                  </a>
                </div>
              </div>

              <div>
                <div className="text-sm text-muted-foreground mb-1">Причина апелляции</div>
                <Card>
                  <CardContent className="p-3 text-sm">{selectedAppeal.reason}</CardContent>
                </Card>
              </div>

              <div>
                <div className="text-sm text-muted-foreground mb-1">Изменить статус</div>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger data-testid="select-appeal-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Открыта</SelectItem>
                    <SelectItem value="in_review">На рассмотрении</SelectItem>
                    <SelectItem value="resolved">Решена</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <div className="text-sm text-muted-foreground mb-1">Заметки администратора</div>
                <Textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Добавьте заметки о рассмотрении апелляции..."
                  className="min-h-[100px]"
                  data-testid="textarea-admin-notes"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedAppeal(null)}>
              Отмена
            </Button>
            <Button onClick={handleSave} disabled={updateMutation.isPending} data-testid="button-save-appeal">
              {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </AdminLayout>
  );
}
