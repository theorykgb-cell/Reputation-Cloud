import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Edit2, Wallet, CreditCard } from "lucide-react";
import { AdminLayout } from "./AdminLayout";
import { useToast } from "@/hooks/use-toast";
import type { Author, User } from "@shared/schema";

export default function AdminAuthors() {
  const { toast } = useToast();
  const [editingAuthor, setEditingAuthor] = useState<(Author & { user?: User }) | null>(null);
  const [editForm, setEditForm] = useState({
    balance: 0,
    totalEarned: 0,
    totalWithdrawn: 0,
    reviewsCount: 0,
    paymentDetails: '',
    isActive: true,
  });
  
  const { data: authors, isLoading } = useQuery<(Author & { user?: User })[]>({
    queryKey: ['/api/admin/authors'],
  });

  const updateAuthorMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      return apiRequest('PATCH', `/api/admin/authors/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/authors'] });
      toast({ title: "Автор обновлен" });
      setEditingAuthor(null);
    },
  });

  const openEditDialog = (author: Author & { user?: User }) => {
    setEditingAuthor(author);
    setEditForm({
      balance: author.balance,
      totalEarned: author.totalEarned,
      totalWithdrawn: author.totalWithdrawn,
      reviewsCount: author.reviewsCount,
      paymentDetails: author.paymentDetails || '',
      isActive: author.isActive,
    });
  };

  const handleSaveEdit = () => {
    if (editingAuthor) {
      // Only send fields that have actually changed
      const updates: Record<string, any> = {};
      if (editForm.balance !== editingAuthor.balance) updates.balance = editForm.balance;
      if (editForm.totalEarned !== editingAuthor.totalEarned) updates.totalEarned = editForm.totalEarned;
      if (editForm.totalWithdrawn !== editingAuthor.totalWithdrawn) updates.totalWithdrawn = editForm.totalWithdrawn;
      if (editForm.reviewsCount !== editingAuthor.reviewsCount) updates.reviewsCount = editForm.reviewsCount;
      if (editForm.paymentDetails !== (editingAuthor.paymentDetails || '')) updates.paymentDetails = editForm.paymentDetails;
      if (editForm.isActive !== editingAuthor.isActive) updates.isActive = editForm.isActive;
      
      if (Object.keys(updates).length > 0) {
        updateAuthorMutation.mutate({ id: editingAuthor.id, data: updates });
      } else {
        setEditingAuthor(null);
      }
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-secondary rounded w-48" />
          {[1, 2, 3].map(i => <div key={i} className="h-20 bg-secondary rounded-lg" />)}
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-authors-title">Управление авторами</h1>
          <p className="text-muted-foreground">Всего: {authors?.length || 0}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Авторы</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {authors?.map((author) => (
                <div key={author.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`row-author-${author.id}`}>
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center">
                      {author.user?.profileImageUrl ? (
                        <img src={author.user.profileImageUrl} alt="" className="h-10 w-10 rounded-full" />
                      ) : (
                        <span className="font-medium">{author.user?.firstName?.[0] || '?'}</span>
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{author.user?.firstName} {author.user?.lastName}</p>
                      <p className="text-sm text-muted-foreground">{author.user?.email}</p>
                      {author.paymentDetails && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          <CreditCard className="w-3 h-3" />
                          {author.paymentDetails}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Отзывов</p>
                      <p className="font-medium">{author.reviewsCount}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Заработано</p>
                      <p className="font-medium">{author.totalEarned.toLocaleString()} руб</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Баланс</p>
                      <p className="font-medium text-primary">{author.balance.toLocaleString()} руб</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Выведено</p>
                      <p className="font-medium">{author.totalWithdrawn.toLocaleString()} руб</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Активен</span>
                      <Switch
                        checked={author.isActive}
                        onCheckedChange={(checked) => updateAuthorMutation.mutate({ id: author.id, data: { isActive: checked } })}
                        data-testid={`switch-active-${author.id}`}
                      />
                    </div>
                    <Badge variant={author.isActive ? 'default' : 'secondary'}>
                      {author.isActive ? 'Активен' : 'Неактивен'}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditDialog(author)}
                      data-testid={`button-edit-${author.id}`}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              {authors?.length === 0 && (
                <p className="text-center text-muted-foreground py-8">Нет зарегистрированных авторов</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Edit Author Dialog */}
      <Dialog open={!!editingAuthor} onOpenChange={(open) => !open && setEditingAuthor(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              Редактирование автора: {editingAuthor?.user?.firstName} {editingAuthor?.user?.lastName}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Баланс (руб)</Label>
                <Input
                  type="number"
                  value={editForm.balance}
                  onChange={(e) => setEditForm({ ...editForm, balance: parseInt(e.target.value) || 0 })}
                  data-testid="input-edit-balance"
                />
              </div>
              <div className="space-y-2">
                <Label>Кол-во отзывов</Label>
                <Input
                  type="number"
                  value={editForm.reviewsCount}
                  onChange={(e) => setEditForm({ ...editForm, reviewsCount: parseInt(e.target.value) || 0 })}
                  data-testid="input-edit-reviews"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Всего заработано</Label>
                <Input
                  type="number"
                  value={editForm.totalEarned}
                  onChange={(e) => setEditForm({ ...editForm, totalEarned: parseInt(e.target.value) || 0 })}
                  data-testid="input-edit-earned"
                />
              </div>
              <div className="space-y-2">
                <Label>Выведено</Label>
                <Input
                  type="number"
                  value={editForm.totalWithdrawn}
                  onChange={(e) => setEditForm({ ...editForm, totalWithdrawn: parseInt(e.target.value) || 0 })}
                  data-testid="input-edit-withdrawn"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Реквизиты для выплаты</Label>
              <Textarea
                value={editForm.paymentDetails}
                onChange={(e) => setEditForm({ ...editForm, paymentDetails: e.target.value })}
                placeholder="Номер карты, кошелек и т.д."
                data-testid="input-edit-payment"
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={editForm.isActive}
                onCheckedChange={(checked) => setEditForm({ ...editForm, isActive: checked })}
                data-testid="switch-edit-active"
              />
              <Label>Активен</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingAuthor(null)}>Отмена</Button>
            <Button onClick={handleSaveEdit} disabled={updateAuthorMutation.isPending} data-testid="button-save-author">
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
