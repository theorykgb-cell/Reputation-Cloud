import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Trash2, ShieldCheck } from "lucide-react";
import { AdminLayout } from "./AdminLayout";
import { useToast } from "@/hooks/use-toast";
import type { Business } from "@shared/schema";

export default function AdminBusinesses() {
  const { toast } = useToast();
  
  const { data: businesses, isLoading } = useQuery<Business[]>({
    queryKey: ['/api/admin/businesses'],
  });

  const updateBusinessMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      return apiRequest('PATCH', `/api/admin/businesses/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      toast({ title: "Бизнес обновлен" });
    },
  });

  const deleteBusinessMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/admin/businesses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/businesses'] });
      toast({ title: "Бизнес удален" });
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
          <h1 className="text-3xl font-bold" data-testid="text-businesses-title">Управление бизнесами</h1>
          <p className="text-muted-foreground">Всего: {businesses?.length || 0}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Бизнесы</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {businesses?.map((business) => (
                <div key={business.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`row-business-${business.id}`}>
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center">
                      <span className="font-bold text-lg">{business.name?.[0]?.toUpperCase()}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{business.name}</p>
                        {business.verified && <ShieldCheck className="h-4 w-4 text-green-500" />}
                      </div>
                      <p className="text-sm text-muted-foreground">{business.category}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Верифицирован</span>
                      <Switch
                        checked={business.verified || false}
                        onCheckedChange={(checked) => updateBusinessMutation.mutate({ id: business.id, data: { verified: checked } })}
                        data-testid={`switch-verified-${business.id}`}
                      />
                    </div>
                    <Select
                      value={business.subscriptionPlan || 'free'}
                      onValueChange={(value) => updateBusinessMutation.mutate({ id: business.id, data: { subscriptionPlan: value } })}
                    >
                      <SelectTrigger className="w-32" data-testid={`select-plan-${business.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="free">Free</SelectItem>
                        <SelectItem value="pro">Pro</SelectItem>
                        <SelectItem value="business">Business</SelectItem>
                      </SelectContent>
                    </Select>
                    <Badge variant={business.subscriptionPlan === 'business' ? 'default' : business.subscriptionPlan === 'pro' ? 'secondary' : 'outline'}>
                      {business.subscriptionPlan?.toUpperCase()}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteBusinessMutation.mutate(business.id)}
                      data-testid={`button-delete-${business.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
