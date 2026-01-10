import { useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { 
  Shield, 
  Eye, 
  Ban, 
  AlertTriangle, 
  CheckCircle2, 
  Brain, 
  Users, 
  Scale, 
  MessageSquare,
  Phone,
  Receipt,
  Fingerprint,
  Clock,
  TrendingUp,
  Award,
  ShieldCheck,
  UserX,
  Bot,
  Loader2
} from "lucide-react";
import { Link } from "wouter";

const appealFormSchema = z.object({
  reviewId: z.string().optional(),
  contactEmail: z.string().email("Введите корректный email"),
  reason: z.string().min(20, "Минимум 20 символов").max(1000, "Максимум 1000 символов"),
});

const fraudReportFormSchema = z.object({
  violationType: z.enum(["fake_positive", "fake_negative", "multiple_accounts", "bribery", "bot_activity", "other"]),
  description: z.string().min(50, "Минимум 50 символов").max(1500, "Максимум 1500 символов"),
  evidenceUrl: z.string().url("Введите корректную ссылку").optional().or(z.literal("")),
  contactEmail: z.string().email("Введите корректный email"),
});

const VIOLATION_TYPES = {
  fake_positive: "Фейковые положительные отзывы",
  fake_negative: "Фейковые негативные отзывы (чёрный PR)",
  multiple_accounts: "Множественные аккаунты",
  bribery: "Подкуп за отзывы",
  bot_activity: "Бот-активность",
  other: "Другое нарушение",
};

export default function AntiFraudPolicy() {
  const { toast } = useToast();
  const [appealOpen, setAppealOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const appealForm = useForm<z.infer<typeof appealFormSchema>>({
    resolver: zodResolver(appealFormSchema),
    defaultValues: {
      reviewId: "",
      contactEmail: "",
      reason: "",
    },
  });

  const reportForm = useForm<z.infer<typeof fraudReportFormSchema>>({
    resolver: zodResolver(fraudReportFormSchema),
    defaultValues: {
      violationType: "fake_positive",
      description: "",
      evidenceUrl: "",
      contactEmail: "",
    },
  });

  const appealMutation = useMutation({
    mutationFn: async (data: z.infer<typeof appealFormSchema>) => {
      return apiRequest('/api/appeals', {
        method: 'POST',
        body: JSON.stringify({
          ...data,
          reviewId: data.reviewId ? parseInt(data.reviewId) : null,
        }),
      });
    },
    onSuccess: () => {
      toast({ title: "Апелляция отправлена", description: "Мы рассмотрим вашу апелляцию в течение 48 часов" });
      setAppealOpen(false);
      appealForm.reset();
    },
    onError: () => {
      toast({ title: "Ошибка", description: "Не удалось отправить апелляцию", variant: "destructive" });
    },
  });

  const reportMutation = useMutation({
    mutationFn: async (data: z.infer<typeof fraudReportFormSchema>) => {
      return apiRequest('/api/fraud-reports', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({ title: "Жалоба отправлена", description: "Спасибо за помощь в поддержании честности платформы" });
      setReportOpen(false);
      reportForm.reset();
    },
    onError: () => {
      toast({ title: "Ошибка", description: "Не удалось отправить жалобу", variant: "destructive" });
    },
  });

  const detectionMethods = [
    {
      icon: <Brain className="h-6 w-6" />,
      title: "AI-анализ текста",
      description: "Нейросеть анализирует стиль, эмоциональность и естественность каждого отзыва.",
      stats: "99.2% точность"
    },
    {
      icon: <Fingerprint className="h-6 w-6" />,
      title: "Цифровой отпечаток",
      description: "Анализируем устройство, браузер, IP-адрес и паттерны поведения.",
      stats: "Блокировка в реальном времени"
    },
    {
      icon: <Clock className="h-6 w-6" />,
      title: "Временной анализ",
      description: "Отслеживаем подозрительные всплески отзывов и нетипичное время публикации.",
      stats: "Мониторинг 24/7"
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: "Сетевой анализ",
      description: "Выявляем связи между аккаунтами: общие устройства, похожие паттерны.",
      stats: "Граф из 10M+ связей"
    },
    {
      icon: <Receipt className="h-6 w-6" />,
      title: "Верификация покупки",
      description: "Для подтверждённых отзывов проверяем чеки и историю взаимодействия.",
      stats: "Интеграция с ОФД"
    },
    {
      icon: <Phone className="h-6 w-6" />,
      title: "Верификация автора",
      description: "Подтверждение личности через телефон, email и документы.",
      stats: "3 уровня проверки"
    }
  ];

  const prohibitedActions = [
    { icon: <UserX className="h-5 w-5" />, title: "Фейковые отзывы", description: "Публикация отзывов без реального опыта" },
    { icon: <Bot className="h-5 w-5" />, title: "Автоматизация", description: "Использование ботов и скриптов" },
    { icon: <Users className="h-5 w-5" />, title: "Множественные аккаунты", description: "Создание нескольких аккаунтов для накрутки" },
    { icon: <TrendingUp className="h-5 w-5" />, title: "Заказные отзывы", description: "Покупка или продажа отзывов" },
    { icon: <Ban className="h-5 w-5" />, title: "Чёрный PR", description: "Ложные негативные отзывы о конкурентах" },
    { icon: <AlertTriangle className="h-5 w-5" />, title: "Манипуляции", description: "Подкуп за 5 звёзд без права на честное мнение" }
  ];

  const consequences = [
    { level: "Предупреждение", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400", description: "При первом незначительном нарушении" },
    { level: "Удаление отзыва", color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400", description: "Фейковые отзывы удаляются навсегда" },
    { level: "Блокировка аккаунта", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400", description: "При грубых или повторных нарушениях" },
    { level: "Отмена выплат", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400", description: "Авторам отменяются все накопления" },
    { level: "Юридические меры", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400", description: "При масштабном мошенничестве" }
  ];

  const businessRules = [
    { allowed: true, text: "Просить клиентов оставить честный отзыв" },
    { allowed: true, text: "Предлагать скидку за отзыв (без указания оценки)" },
    { allowed: true, text: "Размещать QR-коды и виджеты" },
    { allowed: true, text: "Отвечать на отзывы и решать проблемы" },
    { allowed: false, text: "Требовать только положительные отзывы" },
    { allowed: false, text: "Заказывать фейковые отзывы" },
    { allowed: false, text: "Удалять негативные отзывы без оснований" },
    { allowed: false, text: "Публиковать отзывы от имени клиентов" }
  ];

  const appealProcess = [
    { step: 1, title: "Подача апелляции", description: "Заполните форму с указанием ID отзыва" },
    { step: 2, title: "Рассмотрение модератором", description: "Независимый модератор изучает отзыв" },
    { step: 3, title: "Решение в течение 48 часов", description: "Вы получите обоснованное решение по email" },
    { step: 4, title: "Повторная апелляция", description: "Можно подать повторную апелляцию" }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <section className="pt-24 pb-16 px-4 bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto text-center max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6"
          >
            <Shield className="w-4 h-4" />
            <span className="text-sm font-medium">Защита честности отзывов</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-display font-bold mb-6"
          >
            Антифрод-политика <span className="text-primary">Wikick</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            Мы защищаем честность отзывов, чтобы потребители могли доверять рейтингам
          </motion.p>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Наши принципы</Badge>
            <h2 className="text-3xl font-display font-bold mb-4">Почему честность — наш приоритет</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="h-full text-center">
              <CardContent className="p-6">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Eye className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-bold text-lg mb-2">Прозрачность</h3>
                <p className="text-muted-foreground text-sm">Мы открыто рассказываем, как работает наша система защиты</p>
              </CardContent>
            </Card>
            <Card className="h-full text-center">
              <CardContent className="p-6">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Scale className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-bold text-lg mb-2">Справедливость</h3>
                <p className="text-muted-foreground text-sm">Каждое решение можно обжаловать</p>
              </CardContent>
            </Card>
            <Card className="h-full text-center">
              <CardContent className="p-6">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <ShieldCheck className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-bold text-lg mb-2">Независимость</h3>
                <p className="text-muted-foreground text-sm">Бизнес не может удалить честный негативный отзыв</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-secondary/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Технологии</Badge>
            <h2 className="text-3xl font-display font-bold mb-4">Как мы выявляем фейки</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {detectionMethods.map((method, idx) => (
              <Card key={idx} className="h-full">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 text-primary">
                      {method.icon}
                    </div>
                    <div>
                      <h3 className="font-bold mb-1">{method.title}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{method.description}</p>
                      <Badge variant="outline" className="text-xs">{method.stats}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <Badge variant="destructive" className="mb-4">Запрещено</Badge>
            <h2 className="text-3xl font-display font-bold mb-4">Что запрещено на платформе</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {prohibitedActions.map((action, idx) => (
              <Card key={idx} className="h-full border-destructive/20">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0 text-destructive">
                      {action.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm mb-1">{action.title}</h3>
                      <p className="text-xs text-muted-foreground">{action.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-secondary/30">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Для бизнеса</Badge>
            <h2 className="text-3xl font-display font-bold mb-4">Правила для компаний</h2>
          </div>

          <Card>
            <CardContent className="p-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-bold text-green-600 dark:text-green-400 mb-4 flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5" />
                    Разрешено
                  </h3>
                  <ul className="space-y-3">
                    {businessRules.filter(r => r.allowed).map((rule, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                        <span className="text-sm">{rule.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-bold text-red-600 dark:text-red-400 mb-4 flex items-center gap-2">
                    <Ban className="h-5 w-5" />
                    Запрещено
                  </h3>
                  <ul className="space-y-3">
                    {businessRules.filter(r => !r.allowed).map((rule, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Ban className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                        <span className="text-sm">{rule.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Санкции</Badge>
            <h2 className="text-3xl font-display font-bold mb-4">Последствия нарушений</h2>
          </div>

          <div className="space-y-4">
            {consequences.map((item, idx) => (
              <Card key={idx}>
                <CardContent className="p-4 flex items-center gap-4">
                  <Badge className={`${item.color} shrink-0`}>{item.level}</Badge>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-secondary/30">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Апелляция</Badge>
            <h2 className="text-3xl font-display font-bold mb-4">Как обжаловать решение</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {appealProcess.map((item, idx) => (
              <Card key={idx} className="h-full">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold shrink-0">
                      {item.step}
                    </div>
                    <div>
                      <h3 className="font-bold mb-1">{item.title}</h3>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-8">
            <Dialog open={appealOpen} onOpenChange={setAppealOpen}>
              <DialogTrigger asChild>
                <Button size="lg" variant="outline" data-testid="button-submit-appeal">
                  <MessageSquare className="mr-2 h-5 w-5" />
                  Подать апелляцию
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Подать апелляцию</DialogTitle>
                  <DialogDescription>
                    Заполните форму, чтобы обжаловать решение по вашему отзыву
                  </DialogDescription>
                </DialogHeader>
                <Form {...appealForm}>
                  <form onSubmit={appealForm.handleSubmit((data) => appealMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={appealForm.control}
                      name="reviewId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ID отзыва (если известен)</FormLabel>
                          <FormControl>
                            <Input placeholder="Например: 123" {...field} data-testid="input-appeal-review-id" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={appealForm.control}
                      name="contactEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email для связи *</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="your@email.com" {...field} data-testid="input-appeal-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={appealForm.control}
                      name="reason"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Причина апелляции *</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Опишите, почему вы считаете решение ошибочным (минимум 20 символов)"
                              className="min-h-[120px]"
                              {...field} 
                              data-testid="textarea-appeal-reason"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button type="submit" disabled={appealMutation.isPending} data-testid="button-submit-appeal-form">
                        {appealMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Отправить апелляцию
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="w-20 h-20 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                  <Award className="h-10 w-10" />
                </div>
                <div className="text-center md:text-left flex-1">
                  <h3 className="text-2xl font-bold mb-2">Сообщите о нарушении</h3>
                  <p className="opacity-90 mb-4">
                    Заметили фейковый отзыв или подозрительную активность? Помогите нам сделать платформу честнее
                  </p>
                  <Dialog open={reportOpen} onOpenChange={setReportOpen}>
                    <DialogTrigger asChild>
                      <Button variant="secondary" size="lg" data-testid="button-report-fraud">
                        <AlertTriangle className="mr-2 h-5 w-5" />
                        Сообщить о нарушении
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Сообщить о нарушении</DialogTitle>
                        <DialogDescription>
                          Опишите нарушение, которое вы обнаружили
                        </DialogDescription>
                      </DialogHeader>
                      <Form {...reportForm}>
                        <form onSubmit={reportForm.handleSubmit((data) => reportMutation.mutate(data))} className="space-y-4">
                          <FormField
                            control={reportForm.control}
                            name="violationType"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Тип нарушения *</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger data-testid="select-violation-type">
                                      <SelectValue placeholder="Выберите тип нарушения" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {Object.entries(VIOLATION_TYPES).map(([key, label]) => (
                                      <SelectItem key={key} value={key}>{label}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={reportForm.control}
                            name="description"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Описание нарушения *</FormLabel>
                                <FormControl>
                                  <Textarea 
                                    placeholder="Опишите подробно, что вы обнаружили (минимум 50 символов)"
                                    className="min-h-[120px]"
                                    {...field} 
                                    data-testid="textarea-fraud-description"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={reportForm.control}
                            name="evidenceUrl"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Ссылка на доказательства</FormLabel>
                                <FormControl>
                                  <Input placeholder="https://..." {...field} data-testid="input-evidence-url" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={reportForm.control}
                            name="contactEmail"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Email для связи *</FormLabel>
                                <FormControl>
                                  <Input type="email" placeholder="your@email.com" {...field} data-testid="input-fraud-email" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <DialogFooter>
                            <Button type="submit" disabled={reportMutation.isPending} data-testid="button-submit-fraud-form">
                              {reportMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                              Отправить жалобу
                            </Button>
                          </DialogFooter>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="py-16 px-4 border-t">
        <div className="container mx-auto max-w-4xl text-center">
          <p className="text-sm text-muted-foreground mb-4">
            Последнее обновление политики: 10 января 2026 г.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/terms">
              <Button variant="ghost" size="sm">Пользовательское соглашение</Button>
            </Link>
            <Link href="/privacy">
              <Button variant="ghost" size="sm">Политика конфиденциальности</Button>
            </Link>
            <Link href="/for-business">
              <Button variant="ghost" size="sm">Для бизнеса</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
