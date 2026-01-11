import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, XCircle, Clock, Globe, Phone, MapPin, FileText, Building2, ExternalLink } from "lucide-react";
import { AdminLayout } from "./AdminLayout";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { useState } from "react";
import type { VerificationRequest, Business } from "@shared/schema";
import { Link } from "wouter";

type VerificationWithBusiness = VerificationRequest & { business?: Business };

export default function AdminVerification() {
  const { toast } = useToast();
  
  const { data: requests, isLoading } = useQuery<VerificationWithBusiness[]>({
    queryKey: ['/api/admin/verification-requests'],
  });

  const processRequestMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: { status: string; adminNotes?: string } }) => {
      return apiRequest('PATCH', `/api/admin/verification-requests/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/verification-requests'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({ title: "Статус заявки обновлен" });
    },
    onError: () => {
      toast({ title: "Ошибка при обновлении заявки", variant: "destructive" });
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

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'website': return <Globe className="h-4 w-4" />;
      case 'phone': return <Phone className="h-4 w-4" />;
      case 'address': return <MapPin className="h-4 w-4" />;
      case 'documents': return <FileText className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'website': return 'Веб-сайт';
      case 'phone': return 'Телефон';
      case 'address': return 'Адрес';
      case 'documents': return 'Документы';
      default: return type;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved': return <Badge variant="default" className="bg-green-500">Одобрено</Badge>;
      case 'pending': return <Badge variant="secondary">На проверке</Badge>;
      case 'rejected': return <Badge variant="destructive">Отклонено</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const pendingRequests = requests?.filter(r => r.status === 'pending') || [];
  const processedRequests = requests?.filter(r => r.status === 'approved' || r.status === 'rejected') || [];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-verification-title">Верификация бизнесов</h1>
          <p className="text-muted-foreground">Ожидают проверки: {pendingRequests.length}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Ожидающие заявки</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingRequests.map((request) => (
                <VerificationRow 
                  key={request.id} 
                  request={request} 
                  onProcess={processRequestMutation.mutate}
                  getTypeIcon={getTypeIcon}
                  getTypeLabel={getTypeLabel}
                />
              ))}
              {pendingRequests.length === 0 && (
                <p className="text-center text-muted-foreground py-8">Нет ожидающих заявок</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>История заявок</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {processedRequests.map((request) => (
                <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`row-verification-${request.id}`}>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center">
                      {getTypeIcon(request.type)}
                    </div>
                    <div>
                      <p className="font-medium flex items-center gap-2">
                        {getTypeLabel(request.type)}
                        {request.business && (
                          <Link href={`/businesses/${request.businessId}`}>
                            <span className="text-primary text-sm hover:underline flex items-center gap-1">
                              <Building2 className="h-3 w-3" />
                              {request.business.name}
                            </span>
                          </Link>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {request.submittedAt && format(new Date(request.submittedAt), 'dd MMM yyyy, HH:mm', { locale: ru })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {getStatusBadge(request.status)}
                    {request.adminNotes && (
                      <p className="text-sm text-muted-foreground max-w-xs truncate">{request.adminNotes}</p>
                    )}
                  </div>
                </div>
              ))}
              {processedRequests.length === 0 && (
                <p className="text-center text-muted-foreground py-8">История пуста</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

function VerificationRow({ 
  request, 
  onProcess, 
  getTypeIcon,
  getTypeLabel 
}: { 
  request: VerificationWithBusiness; 
  onProcess: (params: { id: number; data: { status: string; adminNotes?: string } }) => void;
  getTypeIcon: (type: string) => React.ReactNode;
  getTypeLabel: (type: string) => string;
}) {
  const [adminNotes, setAdminNotes] = useState('');

  return (
    <div className="p-4 border rounded-lg" data-testid={`row-pending-${request.id}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-3">
          <div className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center">
            {getTypeIcon(request.type)}
          </div>
          <div>
            <p className="font-bold text-lg">{getTypeLabel(request.type)}</p>
            {request.business && (
              <Link href={`/businesses/${request.businessId}`}>
                <span className="text-primary text-sm hover:underline flex items-center gap-1">
                  <Building2 className="h-3 w-3" />
                  {request.business.name}
                  <ExternalLink className="h-3 w-3" />
                </span>
              </Link>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              {request.submittedAt && format(new Date(request.submittedAt), 'dd MMM yyyy, HH:mm', { locale: ru })}
            </p>
          </div>
        </div>
        <Badge variant="secondary">
          <Clock className="h-3 w-3 mr-1" />
          На проверке
        </Badge>
      </div>
      
      {request.notes && (
        <div className="bg-secondary/50 p-3 rounded-md mb-3">
          <p className="text-sm font-medium mb-1">Комментарий от бизнеса:</p>
          <p className="text-sm">{request.notes}</p>
        </div>
      )}

      {request.documentUrl && (
        <div className="bg-secondary/50 p-3 rounded-md mb-3">
          <p className="text-sm font-medium mb-1">Прикрепленный документ:</p>
          <a 
            href={request.documentUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-sm text-primary hover:underline flex items-center gap-1"
          >
            <FileText className="h-3 w-3" />
            Открыть документ
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}

      <div className="mb-3">
        <Textarea
          placeholder="Комментарий администратора (опционально)"
          value={adminNotes}
          onChange={(e) => setAdminNotes(e.target.value)}
          className="text-sm"
          data-testid={`textarea-note-${request.id}`}
        />
      </div>

      <div className="flex gap-3">
        <Button
          onClick={() => onProcess({ id: request.id, data: { status: 'approved', adminNotes } })}
          className="flex-1"
          data-testid={`button-approve-${request.id}`}
        >
          <CheckCircle className="h-4 w-4 mr-2" />
          Одобрить
        </Button>
        <Button
          variant="destructive"
          onClick={() => onProcess({ id: request.id, data: { status: 'rejected', adminNotes } })}
          className="flex-1"
          data-testid={`button-reject-${request.id}`}
        >
          <XCircle className="h-4 w-4 mr-2" />
          Отклонить
        </Button>
      </div>
    </div>
  );
}
