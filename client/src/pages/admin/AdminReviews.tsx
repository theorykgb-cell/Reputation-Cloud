import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Trash2, Star, Edit2, Building2 } from "lucide-react";
import { AdminLayout } from "./AdminLayout";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import type { Review, Business, User } from "@shared/schema";

type ReviewWithRelations = Review & { business?: Business; author?: User };

export default function AdminReviews() {
  const { toast } = useToast();
  const [editingReview, setEditingReview] = useState<ReviewWithRelations | null>(null);
  const [editForm, setEditForm] = useState({
    rating: 5,
    text: '',
    status: 'pending' as 'pending' | 'published' | 'flagged',
    category: '',
    sentimentLabel: 'neutral' as 'positive' | 'neutral' | 'negative',
    sentimentScore: 50,
    createdAt: '',
  });
  
  const { data: reviews, isLoading } = useQuery<ReviewWithRelations[]>({
    queryKey: ['/api/admin/reviews'],
  });

  const updateReviewMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      return apiRequest('PATCH', `/api/admin/reviews/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/reviews'] });
      toast({ title: "Отзыв обновлен" });
      setEditingReview(null);
    },
  });

  const deleteReviewMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/admin/reviews/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/reviews'] });
      toast({ title: "Отзыв удален" });
    },
  });

  const openEditDialog = (review: ReviewWithRelations) => {
    setEditingReview(review);
    setEditForm({
      rating: review.rating,
      text: review.text,
      status: review.status as 'pending' | 'published' | 'flagged',
      category: review.category || '',
      sentimentLabel: (review.sentimentLabel as 'positive' | 'neutral' | 'negative') || 'neutral',
      sentimentScore: review.sentimentScore || 50,
      createdAt: review.createdAt ? new Date(review.createdAt).toISOString().slice(0, 16) : '',
    });
  };

  const handleSaveEdit = () => {
    if (editingReview) {
      // Only send fields that have actually changed
      const updates: Record<string, any> = {};
      if (editForm.rating !== editingReview.rating) updates.rating = editForm.rating;
      if (editForm.text !== editingReview.text) updates.text = editForm.text;
      if (editForm.status !== editingReview.status) updates.status = editForm.status;
      if (editForm.category !== (editingReview.category || '')) updates.category = editForm.category;
      if (editForm.sentimentLabel !== (editingReview.sentimentLabel || 'neutral')) updates.sentimentLabel = editForm.sentimentLabel;
      if (editForm.sentimentScore !== (editingReview.sentimentScore || 50)) updates.sentimentScore = editForm.sentimentScore;
      const originalDate = editingReview.createdAt ? new Date(editingReview.createdAt).toISOString().slice(0, 16) : '';
      if (editForm.createdAt && editForm.createdAt !== originalDate) updates.createdAt = editForm.createdAt;
      
      if (Object.keys(updates).length > 0) {
        updateReviewMutation.mutate({ id: editingReview.id, data: updates });
      } else {
        setEditingReview(null);
      }
    }
  };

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
      case 'published': return <Badge variant="default">Опубликован</Badge>;
      case 'pending': return <Badge variant="secondary">На модерации</Badge>;
      case 'flagged': return <Badge variant="destructive">Отклонен</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getSentimentBadge = (label?: string | null, score?: number | null) => {
    if (!label) return null;
    const variant = label === 'positive' ? 'default' : label === 'negative' ? 'destructive' : 'secondary';
    const text = label === 'positive' ? 'Позитивный' : label === 'negative' ? 'Негативный' : 'Нейтральный';
    return (
      <Badge variant={variant} className="text-xs">
        {text} {score ? `(${score}%)` : ''}
      </Badge>
    );
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-reviews-title">Управление отзывами</h1>
          <p className="text-muted-foreground">Всего: {reviews?.length || 0}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Отзывы</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {reviews?.map((review) => (
                <div key={review.id} className="p-4 border rounded-lg" data-testid={`row-review-${review.id}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Building2 className="w-4 h-4" />
                        </span>
                        <p className="font-medium">{review.business?.name || 'Бизнес'}</p>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${i < review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                            />
                          ))}
                        </div>
                        {getSentimentBadge(review.sentimentLabel, review.sentimentScore)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {review.createdAt && format(new Date(review.createdAt), 'dd MMM yyyy, HH:mm', { locale: ru })}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {getStatusBadge(review.status)}
                      <Select
                        value={review.status}
                        onValueChange={(value) => updateReviewMutation.mutate({ id: review.id, data: { status: value } })}
                      >
                        <SelectTrigger className="w-40" data-testid={`select-status-${review.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">На модерации</SelectItem>
                          <SelectItem value="published">Опубликовать</SelectItem>
                          <SelectItem value="flagged">Отклонить</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(review)}
                        data-testid={`button-edit-${review.id}`}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteReviewMutation.mutate(review.id)}
                        data-testid={`button-delete-${review.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm">{review.text}</p>
                  {review.category && (
                    <Badge variant="outline" className="mt-2 text-xs">
                      Категория: {review.category}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Edit Review Dialog */}
      <Dialog open={!!editingReview} onOpenChange={(open) => !open && setEditingReview(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              Редактирование отзыва #{editingReview?.id}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Рейтинг</Label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setEditForm({ ...editForm, rating: star })}
                    className="focus:outline-none"
                    data-testid={`button-star-${star}`}
                  >
                    <Star
                      className={`h-6 w-6 ${star <= editForm.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                    />
                  </button>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Текст отзыва</Label>
              <Textarea
                value={editForm.text}
                onChange={(e) => setEditForm({ ...editForm, text: e.target.value })}
                rows={4}
                data-testid="input-edit-text"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Статус</Label>
                <Select 
                  value={editForm.status} 
                  onValueChange={(v) => setEditForm({ ...editForm, status: v as 'pending' | 'published' | 'flagged' })}
                >
                  <SelectTrigger data-testid="select-edit-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">На модерации</SelectItem>
                    <SelectItem value="published">Опубликован</SelectItem>
                    <SelectItem value="flagged">Отклонен</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Категория</Label>
                <Input
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  placeholder="service, quality, price"
                  data-testid="input-edit-category"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Тональность</Label>
                <Select 
                  value={editForm.sentimentLabel} 
                  onValueChange={(v) => setEditForm({ ...editForm, sentimentLabel: v as 'positive' | 'neutral' | 'negative' })}
                >
                  <SelectTrigger data-testid="select-edit-sentiment">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="positive">Позитивный</SelectItem>
                    <SelectItem value="neutral">Нейтральный</SelectItem>
                    <SelectItem value="negative">Негативный</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Оценка тональности (%)</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={editForm.sentimentScore}
                  onChange={(e) => setEditForm({ ...editForm, sentimentScore: parseInt(e.target.value) || 0 })}
                  data-testid="input-edit-sentiment-score"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Дата создания отзыва</Label>
              <Input
                type="datetime-local"
                value={editForm.createdAt}
                onChange={(e) => setEditForm({ ...editForm, createdAt: e.target.value })}
                data-testid="input-edit-date"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingReview(null)}>Отмена</Button>
            <Button onClick={handleSaveEdit} disabled={updateReviewMutation.isPending} data-testid="button-save-review">
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
