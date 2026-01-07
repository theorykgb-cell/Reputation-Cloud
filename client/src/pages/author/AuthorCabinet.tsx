import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, Wallet, TrendingUp, FileText, CreditCard, ArrowRight, Clock, CheckCircle, XCircle } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import type { Author, AuthorEarning, WithdrawalRequest } from "@shared/schema";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Navigation } from "@/components/Navigation";

export default function AuthorCabinet() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [withdrawDialogOpen, setWithdrawDialogOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [paymentDetails, setPaymentDetails] = useState("");

  const { data: author, isLoading: authorLoading, error } = useQuery<Author>({
    queryKey: ["/api/authors/me"],
    enabled: !!user,
  });

  const { data: earnings } = useQuery<AuthorEarning[]>({
    queryKey: ["/api/authors/earnings"],
    enabled: !!author,
  });

  const { data: withdrawals } = useQuery<WithdrawalRequest[]>({
    queryKey: ["/api/authors/withdrawals"],
    enabled: !!author,
  });

  const registerMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/authors/register", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/authors/me"] });
      toast({ title: "Регистрация успешна", description: "Добро пожаловать в программу авторов!" });
    },
    onError: (err: any) => {
      toast({ title: "Ошибка", description: err.message, variant: "destructive" });
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async (data: { amount: number; paymentDetails: string }) => {
      return await apiRequest("POST", "/api/authors/withdraw", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/authors/me"] });
      queryClient.invalidateQueries({ queryKey: ["/api/authors/withdrawals"] });
      setWithdrawDialogOpen(false);
      setWithdrawAmount("");
      toast({ title: "Заявка создана", description: "Ваша заявка на вывод средств принята в обработку" });
    },
    onError: (err: any) => {
      toast({ title: "Ошибка", description: err.message, variant: "destructive" });
    },
  });

  if (authLoading || authorLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-6 text-center">
          <FileText className="h-16 w-16 text-muted-foreground mb-6" />
          <h1 className="text-2xl font-bold mb-2">Авторизуйтесь</h1>
          <p className="text-muted-foreground mb-6 max-w-md">
            Для доступа к кабинету автора необходимо войти в систему
          </p>
          <Link href="/api/login">
            <Button size="lg" data-testid="button-login">Войти</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (error || !author) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-6 text-center">
          <FileText className="h-16 w-16 text-muted-foreground mb-6" />
          <h1 className="text-2xl font-bold mb-2">Станьте автором</h1>
          <p className="text-muted-foreground mb-6 max-w-md">
            Зарегистрируйтесь как автор отзывов и зарабатывайте 150 рублей за каждый написанный отзыв
          </p>
          <Button 
            size="lg" 
            onClick={() => registerMutation.mutate()}
            disabled={registerMutation.isPending}
            data-testid="button-register-author"
          >
            {registerMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Стать автором
          </Button>
          <Link href="/for-authors" className="mt-4">
            <Button variant="ghost" data-testid="link-learn-more">
              Узнать больше о программе
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const canWithdraw = author.balance >= 5000;

  const handleWithdraw = () => {
    const amount = parseInt(withdrawAmount);
    if (isNaN(amount) || amount < 5000) {
      toast({ title: "Ошибка", description: "Минимальная сумма вывода 5000 рублей", variant: "destructive" });
      return;
    }
    if (amount > author.balance) {
      toast({ title: "Ошибка", description: "Недостаточно средств", variant: "destructive" });
      return;
    }
    if (!paymentDetails.trim()) {
      toast({ title: "Ошибка", description: "Укажите реквизиты для вывода", variant: "destructive" });
      return;
    }
    withdrawMutation.mutate({ amount, paymentDetails });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Ожидание</Badge>;
      case "processing":
        return <Badge variant="outline"><Loader2 className="h-3 w-3 mr-1 animate-spin" />В обработке</Badge>;
      case "completed":
        return <Badge variant="default" className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Выполнено</Badge>;
      case "rejected":
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Отклонено</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="max-w-6xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Кабинет автора</h1>
          <p className="text-muted-foreground">Управляйте своими заработками и отзывами</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card data-testid="card-balance">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Баланс</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-balance">{author.balance.toLocaleString()} руб.</div>
              <p className="text-xs text-muted-foreground">Доступно для вывода</p>
            </CardContent>
          </Card>

          <Card data-testid="card-total-earned">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Всего заработано</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-earned">{author.totalEarned.toLocaleString()} руб.</div>
              <p className="text-xs text-muted-foreground">За все время</p>
            </CardContent>
          </Card>

          <Card data-testid="card-reviews-count">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Отзывов</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-reviews-count">{author.reviewsCount}</div>
              <p className="text-xs text-muted-foreground">Написано отзывов</p>
            </CardContent>
          </Card>

          <Card data-testid="card-total-withdrawn">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Выведено</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-withdrawn">{author.totalWithdrawn.toLocaleString()} руб.</div>
              <p className="text-xs text-muted-foreground">За все время</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-wrap gap-4 mb-8">
          <Button
            size="lg"
            disabled={!canWithdraw}
            onClick={() => {
              setPaymentDetails(author.paymentDetails || "");
              setWithdrawDialogOpen(true);
            }}
            data-testid="button-withdraw"
          >
            <CreditCard className="mr-2 h-4 w-4" />
            Вывести средства
          </Button>
          <Link href="/businesses">
            <Button variant="outline" size="lg" data-testid="button-write-review">
              <FileText className="mr-2 h-4 w-4" />
              Написать отзыв
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        {!canWithdraw && author.balance > 0 && (
          <Card className="mb-8 border-amber-500/30 bg-amber-500/5">
            <CardContent className="pt-6">
              <p className="text-sm">
                До минимальной суммы вывода осталось: <strong>{(5000 - author.balance).toLocaleString()} руб.</strong>
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Напишите ещё {Math.ceil((5000 - author.balance) / 150)} отзывов для достижения минимума
              </p>
            </CardContent>
          </Card>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>История начислений</CardTitle>
            </CardHeader>
            <CardContent>
              {earnings && earnings.length > 0 ? (
                <div className="space-y-3">
                  {earnings.slice(0, 10).map((earning) => (
                    <div key={earning.id} className="flex items-center justify-between py-2 border-b last:border-0" data-testid={`earning-${earning.id}`}>
                      <div>
                        <p className="font-medium">+{earning.amount} руб.</p>
                        <p className="text-sm text-muted-foreground">{earning.description || earning.type}</p>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {earning.createdAt && format(new Date(earning.createdAt), "dd MMM yyyy", { locale: ru })}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">Пока нет начислений</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Заявки на вывод</CardTitle>
            </CardHeader>
            <CardContent>
              {withdrawals && withdrawals.length > 0 ? (
                <div className="space-y-3">
                  {withdrawals.map((withdrawal) => (
                    <div key={withdrawal.id} className="flex items-center justify-between py-2 border-b last:border-0" data-testid={`withdrawal-${withdrawal.id}`}>
                      <div>
                        <p className="font-medium">{withdrawal.amount.toLocaleString()} руб.</p>
                        <p className="text-sm text-muted-foreground truncate max-w-[200px]">{withdrawal.paymentDetails}</p>
                      </div>
                      <div className="text-right">
                        {getStatusBadge(withdrawal.status)}
                        <p className="text-xs text-muted-foreground mt-1">
                          {withdrawal.createdAt && format(new Date(withdrawal.createdAt), "dd.MM.yyyy", { locale: ru })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">Нет заявок на вывод</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={withdrawDialogOpen} onOpenChange={setWithdrawDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Вывод средств</DialogTitle>
            <DialogDescription>
              Минимальная сумма вывода - 5000 рублей. Доступно: {author.balance.toLocaleString()} руб.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Сумма</Label>
              <Input
                id="amount"
                type="number"
                placeholder="5000"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                data-testid="input-withdraw-amount"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment">Реквизиты для перевода</Label>
              <Input
                id="payment"
                placeholder="Номер карты или кошелька"
                value={paymentDetails}
                onChange={(e) => setPaymentDetails(e.target.value)}
                data-testid="input-payment-details"
              />
              <p className="text-xs text-muted-foreground">Укажите номер банковской карты, кошелек ЮMoney или другие реквизиты</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setWithdrawDialogOpen(false)}>Отмена</Button>
            <Button onClick={handleWithdraw} disabled={withdrawMutation.isPending} data-testid="button-confirm-withdraw">
              {withdrawMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Вывести
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
