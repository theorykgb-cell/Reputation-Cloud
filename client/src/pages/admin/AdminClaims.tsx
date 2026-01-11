import { AdminLayout } from "./AdminLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Check, X, Building2, User, Phone, Mail, FileText, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Link } from "wouter";
import { type Business, type BusinessClaim } from "@shared/schema";

type ClaimWithDetails = BusinessClaim & { 
  business?: Business; 
  user?: { id: string; firstName?: string | null; lastName?: string | null; email?: string | null };
};

export default function AdminClaims() {
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: claims, isLoading } = useQuery<ClaimWithDetails[]>({
    queryKey: ['/api/admin/claims', statusFilter],
    queryFn: async () => {
      const res = await fetch(`/api/admin/claims?status=${statusFilter}`);
      return res.json();
    },
  });

  const approveMutation = useMutation({
    mutationFn: async (claimId: number) => {
      const res = await fetch(`/api/admin/claims/${claimId}/approve`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to approve claim');
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Заявка одобрена", description: "Владение компанией передано заявителю" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/claims'] });
    },
    onError: () => {
      toast({ title: "Ошибка", description: "Не удалось одобрить заявку", variant: "destructive" });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ claimId, adminNotes }: { claimId: number; adminNotes?: string }) => {
      const res = await fetch(`/api/admin/claims/${claimId}/reject`, { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminNotes })
      });
      if (!res.ok) throw new Error('Failed to reject claim');
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Заявка отклонена" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/claims'] });
    },
    onError: () => {
      toast({ title: "Ошибка", description: "Не удалось отклонить заявку", variant: "destructive" });
    },
  });

  const statusLabels: Record<string, string> = {
    pending: "На рассмотрении",
    approved: "Одобрено",
    rejected: "Отклонено",
  };

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    approved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-2">Заявки на владение компаниями</h1>
          <p className="text-muted-foreground">Рассмотрение и обработка заявок пользователей на управление компаниями</p>
        </div>

        <Tabs value={statusFilter} onValueChange={setStatusFilter}>
          <TabsList>
            <TabsTrigger value="pending" data-testid="tab-claims-pending">
              На рассмотрении
            </TabsTrigger>
            <TabsTrigger value="approved" data-testid="tab-claims-approved">
              Одобренные
            </TabsTrigger>
            <TabsTrigger value="rejected" data-testid="tab-claims-rejected">
              Отклонённые
            </TabsTrigger>
          </TabsList>

          <TabsContent value={statusFilter} className="mt-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : claims && claims.length > 0 ? (
              <div className="space-y-4">
                {claims.map((claim) => (
                  <ClaimCard 
                    key={claim.id} 
                    claim={claim}
                    onApprove={() => approveMutation.mutate(claim.id)}
                    onReject={(notes) => rejectMutation.mutate({ claimId: claim.id, adminNotes: notes })}
                    isApproving={approveMutation.isPending}
                    isRejecting={rejectMutation.isPending}
                    statusLabels={statusLabels}
                    statusColors={statusColors}
                  />
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">Нет заявок в этой категории</p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}

function ClaimCard({ 
  claim, 
  onApprove, 
  onReject,
  isApproving,
  isRejecting,
  statusLabels,
  statusColors
}: { 
  claim: ClaimWithDetails;
  onApprove: () => void;
  onReject: (notes?: string) => void;
  isApproving: boolean;
  isRejecting: boolean;
  statusLabels: Record<string, string>;
  statusColors: Record<string, string>;
}) {
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectNotes, setRejectNotes] = useState("");

  const handleReject = () => {
    onReject(rejectNotes);
    setRejectDialogOpen(false);
    setRejectNotes("");
  };

  return (
    <Card className="p-6">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="flex-1 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Building2 className="w-5 h-5 text-primary" />
                <Link href={`/business/${claim.businessId}`}>
                  <span className="font-semibold text-lg hover:underline cursor-pointer" data-testid={`claim-business-${claim.id}`}>
                    {claim.business?.name || `Компания #${claim.businessId}`}
                  </span>
                </Link>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="w-4 h-4" />
                <span>{claim.user?.firstName} {claim.user?.lastName}</span>
                {claim.user?.email && (
                  <>
                    <span>•</span>
                    <span>{claim.user.email}</span>
                  </>
                )}
              </div>
            </div>
            <Badge className={statusColors[claim.status]}>
              {statusLabels[claim.status]}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            {claim.inn && (
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">ИНН:</span>
                <span className="font-mono">{claim.inn}</span>
              </div>
            )}
            {claim.ogrn && (
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">ОГРН:</span>
                <span className="font-mono">{claim.ogrn}</span>
              </div>
            )}
            {claim.position && (
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Должность:</span>
                <span>{claim.position}</span>
              </div>
            )}
            {claim.contactPhone && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>{claim.contactPhone}</span>
              </div>
            )}
            {claim.contactEmail && (
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span>{claim.contactEmail}</span>
              </div>
            )}
            {claim.documentUrl && (
              <a href={claim.documentUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary hover:underline">
                <ExternalLink className="w-4 h-4" />
                <span>Документ</span>
              </a>
            )}
          </div>

          {claim.message && (
            <div className="bg-muted/50 p-3 rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Сообщение:</p>
              <p className="text-sm">{claim.message}</p>
            </div>
          )}

          {claim.adminNotes && (
            <div className="bg-destructive/10 p-3 rounded-lg">
              <p className="text-sm text-destructive mb-1">Причина отклонения:</p>
              <p className="text-sm">{claim.adminNotes}</p>
            </div>
          )}

          <div className="text-xs text-muted-foreground">
            Заявка от {new Date(claim.createdAt!).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            {claim.reviewedAt && (
              <span> • Рассмотрена {new Date(claim.reviewedAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            )}
          </div>
        </div>

        {claim.status === 'pending' && (
          <div className="flex gap-2 lg:flex-col">
            <Button 
              onClick={onApprove}
              disabled={isApproving || isRejecting}
              className="gap-2"
              data-testid={`approve-claim-${claim.id}`}
            >
              {isApproving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              Одобрить
            </Button>
            
            <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  variant="outline"
                  disabled={isApproving || isRejecting}
                  className="gap-2"
                  data-testid={`reject-claim-${claim.id}`}
                >
                  {isRejecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
                  Отклонить
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Отклонить заявку</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label>Причина отклонения (необязательно)</Label>
                    <Textarea 
                      value={rejectNotes}
                      onChange={(e) => setRejectNotes(e.target.value)}
                      placeholder="Укажите причину отклонения заявки..."
                      className="min-h-[100px]"
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
                      Отмена
                    </Button>
                    <Button variant="destructive" onClick={handleReject}>
                      Отклонить заявку
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>
    </Card>
  );
}
