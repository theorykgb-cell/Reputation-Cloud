import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCurrentBusiness } from "@/hooks/use-current-business";
import { useToast } from "@/hooks/use-toast";
import { useUpload } from "@/hooks/use-upload";
import { useState, useRef } from "react";
import { ShieldCheck, Upload, FileText, Clock, CheckCircle, XCircle, Loader2, RefreshCw } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TrustBadgeList, TrustScoreProgress, type BadgeType } from "@/components/TrustBadge";
import { type VerificationRequest } from "@shared/schema";

export default function Verification() {
  const { business, isLoading } = useCurrentBusiness();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { uploadFile, isUploading } = useUpload();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [verificationType, setVerificationType] = useState<string>('documents');
  const [notes, setNotes] = useState('');
  const [documentUrl, setDocumentUrl] = useState<string | null>(null);

  const { data: badges } = useQuery<{ badgeType: BadgeType }[]>({
    queryKey: ['/api/businesses', business?.id, 'badges'],
    queryFn: async () => {
      if (!business?.id) return [];
      const res = await fetch(`/api/businesses/${business.id}/badges`);
      return res.json();
    },
    enabled: !!business?.id,
  });

  const { data: trustScore } = useQuery<{ score: number; components: any }>({
    queryKey: ['/api/businesses', business?.id, 'trust-score'],
    queryFn: async () => {
      if (!business?.id) return { score: 0, components: {} };
      const res = await fetch(`/api/businesses/${business.id}/trust-score`);
      return res.json();
    },
    enabled: !!business?.id,
  });

  const { data: verificationRequests, isLoading: loadingRequests } = useQuery<VerificationRequest[]>({
    queryKey: ['/api/businesses', business?.id, 'verification'],
    queryFn: async () => {
      if (!business?.id) return [];
      const res = await fetch(`/api/businesses/${business.id}/verification`, { credentials: 'include' });
      return res.json();
    },
    enabled: !!business?.id,
  });

  const submitVerificationMutation = useMutation({
    mutationFn: async (data: { type: string; documentUrl?: string; notes?: string }) => {
      const res = await fetch(`/api/businesses/${business?.id}/verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to submit verification');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/businesses', business?.id, 'verification'] });
      toast({ title: "Заявка отправлена", description: "Мы проверим ваши документы в ближайшее время" });
      setNotes('');
      setDocumentUrl(null);
    },
    onError: () => {
      toast({ title: "Ошибка", description: "Не удалось отправить заявку", variant: "destructive" });
    },
  });

  const refreshBadgesMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/businesses/${business?.id}/badges/refresh`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to refresh badges');
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/businesses', business?.id, 'badges'] });
      queryClient.invalidateQueries({ queryKey: ['/api/businesses', business?.id, 'trust-score'] });
      if (data.length > 0) {
        toast({ title: "Бейджи обновлены", description: `Получено ${data.length} новых значков` });
      } else {
        toast({ title: "Бейджи актуальны", description: "Новых значков нет" });
      }
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await uploadFile(file);
    if (result) {
      setDocumentUrl(result.objectPath);
      toast({ title: "Файл загружен", description: "Документ готов к отправке" });
    }
  };

  const handleSubmit = () => {
    if (!documentUrl && (verificationType === 'documents' || verificationType === 'address')) {
      toast({ title: "Ошибка", description: "Загрузите документ для верификации", variant: "destructive" });
      return;
    }
    submitVerificationMutation.mutate({
      type: verificationType,
      documentUrl: documentUrl || undefined,
      notes: notes || undefined,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20"><CheckCircle className="h-3 w-3 mr-1" />Одобрено</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500/10 text-red-600 border-red-500/20"><XCircle className="h-3 w-3 mr-1" />Отклонено</Badge>;
      default:
        return <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20"><Clock className="h-3 w-3 mr-1" />На проверке</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="text-center py-12">
        <ShieldCheck className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Нет активного бизнеса</h2>
        <p className="text-muted-foreground">Создайте компанию в настройках для доступа к верификации</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Верификация и доверие</h1>
        <p className="text-muted-foreground mt-1">
          Пройдите верификацию для повышения доверия клиентов к вашему бизнесу
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle>Индекс доверия</CardTitle>
                <CardDescription>Ваш текущий рейтинг доверия на платформе</CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => refreshBadgesMutation.mutate()}
                disabled={refreshBadgesMutation.isPending}
                data-testid="button-refresh-badges"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${refreshBadgesMutation.isPending ? 'animate-spin' : ''}`} />
                Обновить
              </Button>
            </CardHeader>
            <CardContent>
              {trustScore && (
                <TrustScoreProgress 
                  score={trustScore.score} 
                  components={trustScore.components} 
                />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ваши бейджи</CardTitle>
              <CardDescription>Значки, подтверждающие качество вашего сервиса</CardDescription>
            </CardHeader>
            <CardContent>
              {badges && badges.length > 0 ? (
                <TrustBadgeList 
                  badges={badges.map(b => b.badgeType)} 
                  size="md"
                  showLabels={true}
                />
              ) : (
                <div className="text-center py-8 bg-muted/30 rounded-lg">
                  <ShieldCheck className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">
                    У вас пока нет бейджей. Пройдите верификацию или улучшите показатели для их получения.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Заявка на верификацию</CardTitle>
              <CardDescription>Отправьте документы для подтверждения вашей компании</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Тип верификации</Label>
                <Select value={verificationType} onValueChange={setVerificationType}>
                  <SelectTrigger data-testid="select-verification-type">
                    <SelectValue placeholder="Выберите тип" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="documents">Документы компании (ИНН, ОГРН)</SelectItem>
                    <SelectItem value="address">Подтверждение адреса</SelectItem>
                    <SelectItem value="phone">Подтверждение телефона</SelectItem>
                    <SelectItem value="website">Подтверждение веб-сайта</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Загрузить документ</Label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  data-testid="input-document-file"
                />
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover-elevate transition-colors"
                >
                  {isUploading ? (
                    <Loader2 className="h-8 w-8 mx-auto animate-spin text-primary" />
                  ) : documentUrl ? (
                    <div className="flex items-center justify-center gap-2 text-emerald-600">
                      <CheckCircle className="h-6 w-6" />
                      <span>Документ загружен</span>
                    </div>
                  ) : (
                    <>
                      <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-muted-foreground">Нажмите для загрузки документа</p>
                      <p className="text-xs text-muted-foreground mt-1">PDF, JPG или PNG до 10 МБ</p>
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Комментарий</Label>
                <Textarea 
                  placeholder="Дополнительная информация для проверки..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  data-testid="textarea-verification-notes"
                />
              </div>

              <Button 
                onClick={handleSubmit}
                disabled={submitVerificationMutation.isPending}
                className="w-full"
                data-testid="button-submit-verification"
              >
                {submitVerificationMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Отправить на проверку
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>История заявок</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingRequests ? (
                <Loader2 className="h-6 w-6 mx-auto animate-spin text-primary" />
              ) : verificationRequests && verificationRequests.length > 0 ? (
                <div className="space-y-4">
                  {verificationRequests.map((request) => (
                    <div 
                      key={request.id}
                      className="p-3 bg-muted/30 rounded-lg space-y-2"
                      data-testid={`verification-request-${request.id}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">
                            {request.type === 'documents' && 'Документы'}
                            {request.type === 'address' && 'Адрес'}
                            {request.type === 'phone' && 'Телефон'}
                            {request.type === 'website' && 'Веб-сайт'}
                          </span>
                        </div>
                        {getStatusBadge(request.status)}
                      </div>
                      {request.adminNotes && request.status === 'rejected' && (
                        <p className="text-xs text-red-600">{request.adminNotes}</p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {new Date(request.submittedAt!).toLocaleDateString('ru-RU')}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground text-sm py-4">
                  Нет заявок на верификацию
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Как повысить доверие?</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-3">
              <p><span className="font-medium text-foreground">Верификация</span> - загрузите документы компании для получения значка</p>
              <p><span className="font-medium text-foreground">Отзывы</span> - получите 50+ положительных отзывов для значка "Надёжный продавец"</p>
              <p><span className="font-medium text-foreground">Рейтинг</span> - поддерживайте рейтинг 4.5+ для значка "Высокий рейтинг"</p>
              <p><span className="font-medium text-foreground">Профиль</span> - заполните все данные профиля, добавьте логотип и фото</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
