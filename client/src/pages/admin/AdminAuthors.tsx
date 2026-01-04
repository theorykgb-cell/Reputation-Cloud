import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { AdminLayout } from "./AdminLayout";
import { useToast } from "@/hooks/use-toast";
import type { Author, User } from "@shared/schema";

export default function AdminAuthors() {
  const { toast } = useToast();
  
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
    },
  });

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
                <AuthorRow key={author.id} author={author} onUpdate={updateAuthorMutation.mutate} />
              ))}
              {authors?.length === 0 && (
                <p className="text-center text-muted-foreground py-8">Нет зарегистрированных авторов</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

function AuthorRow({ author, onUpdate }: { author: Author & { user?: User }; onUpdate: (params: { id: number; data: any }) => void }) {
  const [editingBalance, setEditingBalance] = useState(false);
  const [newBalance, setNewBalance] = useState(author.balance.toString());

  return (
    <div className="flex items-center justify-between p-4 border rounded-lg" data-testid={`row-author-${author.id}`}>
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
          {editingBalance ? (
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={newBalance}
                onChange={(e) => setNewBalance(e.target.value)}
                className="w-24 h-8"
                data-testid={`input-balance-${author.id}`}
              />
              <Button
                size="sm"
                onClick={() => {
                  onUpdate({ id: author.id, data: { balance: parseInt(newBalance) } });
                  setEditingBalance(false);
                }}
              >
                OK
              </Button>
            </div>
          ) : (
            <p 
              className="font-medium cursor-pointer hover:text-primary" 
              onClick={() => setEditingBalance(true)}
              data-testid={`text-balance-${author.id}`}
            >
              {author.balance.toLocaleString()} руб
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Активен</span>
          <Switch
            checked={author.isActive}
            onCheckedChange={(checked) => onUpdate({ id: author.id, data: { isActive: checked } })}
            data-testid={`switch-active-${author.id}`}
          />
        </div>
        <Badge variant={author.isActive ? 'default' : 'secondary'}>
          {author.isActive ? 'Активен' : 'Неактивен'}
        </Badge>
      </div>
    </div>
  );
}
