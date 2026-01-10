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
  AlertTriangle, 
  Clock, 
  Loader2,
  Mail,
  Link as LinkIcon,
  ExternalLink
} from "lucide-react";
import type { FraudReport } from "@shared/schema";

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

const VIOLATION_LABELS: Record<string, string> = {
  fake_positive: "Фейковые положительные",
  fake_negative: "Фейковые негативные",
  multiple_accounts: "Множественные аккаунты",
  bribery: "Подкуп за отзывы",
  bot_activity: "Бот-активность",
  other: "Другое",
};

const VIOLATION_COLORS: Record<string, string> = {
  fake_positive: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  fake_negative: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  multiple_accounts: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  bribery: "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400",
  bot_activity: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400",
  other: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
};

export default function AdminFraudReports() {
  const { toast } = useToast();
  const [selectedReport, setSelectedReport] = useState<FraudReport | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [newStatus, setNewStatus] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: reports = [], isLoading } = useQuery<FraudReport[]>({
    queryKey: ['/api/admin/fraud-reports'],
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status, adminNotes }: { id: number; status: string; adminNotes: string }) => {
      return apiRequest('PATCH', `/api/admin/fraud-reports/${id}`, { status, adminNotes });
    },
    onSuccess: async () => {
      toast({ title: "Жалоба обновлена" });
      await queryClient.invalidateQueries({ queryKey: ['/api/admin/fraud-reports'] });
      await queryClient.refetchQueries({ queryKey: ['/api/admin/fraud-reports'] });
      setSelectedReport(null);
    },
    onError: () => {
      toast({ title: "Ошибка", description: "Не удалось обновить жалобу", variant: "destructive" });
    },
  });

  const handleOpenReport = (report: FraudReport) => {
    setSelectedReport(report);
    setAdminNotes(report.adminNotes || "");
    setNewStatus(report.status);
  };

  const handleSave = () => {
    if (!selectedReport) return;
    updateMutation.mutate({
      id: selectedReport.id,
      status: newStatus,
      adminNotes,
    });
  };

  const filteredReports = statusFilter === 'all' 
    ? reports 
    : reports.filter(r => r.status === statusFilter);

  const stats = {
    total: reports.length,
    open: reports.filter(r => r.status === 'open').length,
    inReview: reports.filter(r => r.status === 'in_review').length,
    resolved: reports.filter(r => r.status === 'resolved').length,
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
          <h1 className="text-2xl font-bold">Жалобы на нарушения</h1>
          <p className="text-muted-foreground">Управление жалобами о фрод-активности</p>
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
          {filteredReports.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Нет жалоб</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredReports.map((report) => (
                <Card key={report.id} className="hover-elevate cursor-pointer" onClick={() => handleOpenReport(report)}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <Badge className={STATUS_COLORS[report.status]}>
                            {STATUS_LABELS[report.status]}
                          </Badge>
                          <Badge className={VIOLATION_COLORS[report.violationType]}>
                            {VIOLATION_LABELS[report.violationType]}
                          </Badge>
                        </div>
                        <p className="text-sm line-clamp-2 mb-2">{report.description}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {report.contactEmail}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {report.createdAt && format(new Date(report.createdAt), "d MMM yyyy, HH:mm", { locale: ru })}
                          </span>
                          {report.evidenceUrl && (
                            <span className="flex items-center gap-1 text-primary">
                              <LinkIcon className="h-3 w-3" />
                              Есть ссылка
                            </span>
                          )}
                        </div>
                      </div>
                      <Button size="sm" variant="outline" data-testid={`button-view-report-${report.id}`}>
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

      <Dialog open={!!selectedReport} onOpenChange={(open) => !open && setSelectedReport(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Жалоба #{selectedReport?.id}</DialogTitle>
          </DialogHeader>
          
          {selectedReport && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-muted-foreground mb-1">Статус</div>
                  <Badge className={STATUS_COLORS[selectedReport.status]}>
                    {STATUS_LABELS[selectedReport.status]}
                  </Badge>
                </div>
                <div>
                  <div className="text-muted-foreground mb-1">Тип нарушения</div>
                  <Badge className={VIOLATION_COLORS[selectedReport.violationType]}>
                    {VIOLATION_LABELS[selectedReport.violationType]}
                  </Badge>
                </div>
              </div>

              <div>
                <div className="text-sm text-muted-foreground mb-1">Дата создания</div>
                <div className="text-sm">{selectedReport.createdAt && format(new Date(selectedReport.createdAt), "d MMMM yyyy, HH:mm", { locale: ru })}</div>
              </div>

              <div>
                <div className="text-sm text-muted-foreground mb-1">Email для связи</div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <a href={`mailto:${selectedReport.contactEmail}`} className="text-primary hover:underline">
                    {selectedReport.contactEmail}
                  </a>
                </div>
              </div>

              <div>
                <div className="text-sm text-muted-foreground mb-1">Описание нарушения</div>
                <Card>
                  <CardContent className="p-3 text-sm">{selectedReport.description}</CardContent>
                </Card>
              </div>

              {selectedReport.evidenceUrl && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Ссылка на доказательства</div>
                  <a 
                    href={selectedReport.evidenceUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-primary hover:underline"
                  >
                    <ExternalLink className="h-4 w-4" />
                    {selectedReport.evidenceUrl}
                  </a>
                </div>
              )}

              <div>
                <div className="text-sm text-muted-foreground mb-1">Изменить статус</div>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger data-testid="select-report-status">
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
                  placeholder="Добавьте заметки о рассмотрении жалобы..."
                  className="min-h-[100px]"
                  data-testid="textarea-admin-notes"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedReport(null)}>
              Отмена
            </Button>
            <Button onClick={handleSave} disabled={updateMutation.isPending} data-testid="button-save-report">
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
