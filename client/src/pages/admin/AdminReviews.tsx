import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Star } from "lucide-react";
import { AdminLayout } from "./AdminLayout";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import type { Review, Business } from "@shared/schema";

export default function AdminReviews() {
  const { toast } = useToast();
  
  const { data: reviews, isLoading } = useQuery<(Review & { business?: Business })[]>({
    queryKey: ['/api/admin/reviews'],
  });

  const updateReviewMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      return apiRequest('PATCH', `/api/admin/reviews/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/reviews'] });
      toast({ title: "Отзыв обновлен" });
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
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium">{review.business?.name || 'Бизнес'}</p>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${i < review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                            />
                          ))}
                        </div>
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
                        onClick={() => deleteReviewMutation.mutate(review.id)}
                        data-testid={`button-delete-${review.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm">{review.text}</p>
                  {review.sentimentLabel && (
                    <div className="mt-2">
                      <Badge variant="outline" className="text-xs">
                        {review.sentimentLabel === 'positive' ? 'Позитивный' : 
                         review.sentimentLabel === 'negative' ? 'Негативный' : 'Нейтральный'}
                        {review.sentimentScore ? ` (${review.sentimentScore}%)` : ''}
                      </Badge>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
