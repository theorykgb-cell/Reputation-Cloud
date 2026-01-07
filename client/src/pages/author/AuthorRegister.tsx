import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, FileText, CheckCircle, Wallet, Star, ArrowRight } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Navigation } from "@/components/Navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const registerSchema = z.object({
  paymentDetails: z.string().min(10, "Укажите реквизиты для получения выплат (минимум 10 символов)").optional().or(z.literal("")),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function AuthorRegister() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      paymentDetails: "",
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: { paymentDetails?: string }) => {
      return await apiRequest("POST", "/api/authors/register", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/authors/me"] });
      toast({ 
        title: "Регистрация успешна", 
        description: "Добро пожаловать в программу авторов!" 
      });
      setLocation("/author-cabinet");
    },
    onError: (err: any) => {
      toast({ 
        title: "Ошибка регистрации", 
        description: err.message, 
        variant: "destructive" 
      });
    },
  });

  const onSubmit = (data: RegisterFormData) => {
    registerMutation.mutate({ 
      paymentDetails: data.paymentDetails || undefined 
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="max-w-4xl mx-auto p-6 py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Регистрация автора
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Станьте частью нашей команды авторов и получайте вознаграждение за каждый написанный отзыв
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card data-testid="card-benefits">
              <CardHeader>
                <CardTitle className="text-xl">Преимущества программы</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-primary/10">
                    <Wallet className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">150 рублей за отзыв</h3>
                    <p className="text-sm text-muted-foreground">
                      Получайте оплату за каждый опубликованный отзыв
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-primary/10">
                    <Star className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Простые правила</h3>
                    <p className="text-sm text-muted-foreground">
                      Пишите честные отзывы о реальном опыте с компаниями
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-primary/10">
                    <CheckCircle className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Быстрые выплаты</h3>
                    <p className="text-sm text-muted-foreground">
                      Вывод средств от 5000 рублей на банковскую карту
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-requirements">
              <CardHeader>
                <CardTitle className="text-xl">Требования к отзывам</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span>Минимум 100 символов текста</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span>Описание реального опыта взаимодействия</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span>Соблюдение правил сообщества</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span>Без оскорблений и нецензурной лексики</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card data-testid="card-registration-form">
            <CardHeader>
              <CardTitle>Форма регистрации</CardTitle>
              <CardDescription>
                {user 
                  ? "Заполните данные для участия в программе авторов" 
                  : "Войдите в систему, чтобы стать автором"
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              {user ? (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="p-4 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-lg font-semibold text-primary">
                            {user.firstName?.[0] || user.email?.[0]?.toUpperCase() || "?"}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium" data-testid="text-user-name">
                            {user.firstName && user.lastName 
                              ? `${user.firstName} ${user.lastName}` 
                              : user.email || "Пользователь"}
                          </p>
                          <p className="text-sm text-muted-foreground">Ваш аккаунт</p>
                        </div>
                      </div>
                    </div>

                    <FormField
                      control={form.control}
                      name="paymentDetails"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Реквизиты для выплат (необязательно)</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Номер карты или кошелька" 
                              data-testid="input-payment-details"
                              {...field} 
                            />
                          </FormControl>
                          <FormDescription>
                            Вы можете указать реквизиты позже в личном кабинете
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="pt-4">
                      <Button 
                        type="submit" 
                        size="lg" 
                        className="w-full"
                        disabled={registerMutation.isPending}
                        data-testid="button-register-author"
                      >
                        {registerMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Регистрация...
                          </>
                        ) : (
                          <>
                            Стать автором
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </div>

                    <p className="text-xs text-center text-muted-foreground">
                      Нажимая кнопку, вы соглашаетесь с правилами программы авторов
                    </p>
                  </form>
                </Form>
              ) : (
                <div className="space-y-6">
                  <div className="p-6 rounded-lg bg-muted/50 text-center">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-4">
                      Для регистрации в программе авторов необходимо войти в систему
                    </p>
                  </div>
                  <Link href="/api/login">
                    <Button size="lg" className="w-full" data-testid="button-login">
                      Войти и стать автором
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 text-center">
          <Link href="/for-authors">
            <Button variant="ghost" data-testid="link-learn-more">
              Узнать больше о программе
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
