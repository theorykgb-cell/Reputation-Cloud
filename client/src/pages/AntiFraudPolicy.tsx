import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { 
  Shield, 
  Eye, 
  Ban, 
  AlertTriangle, 
  CheckCircle2, 
  Brain, 
  Users, 
  FileSearch, 
  Scale, 
  MessageSquare,
  Phone,
  Receipt,
  Fingerprint,
  Clock,
  TrendingUp,
  Award,
  ArrowRight,
  ShieldCheck,
  UserX,
  Bot,
  Gavel
} from "lucide-react";
import { Link } from "wouter";

export default function AntiFraudPolicy() {
  const detectionMethods = [
    {
      icon: <Brain className="h-6 w-6" />,
      title: "AI-анализ текста",
      description: "Нейросеть анализирует стиль, эмоциональность и естественность каждого отзыва. Шаблонные и сгенерированные тексты выявляются автоматически.",
      stats: "99.2% точность"
    },
    {
      icon: <Fingerprint className="h-6 w-6" />,
      title: "Цифровой отпечаток",
      description: "Анализируем устройство, браузер, IP-адрес и паттерны поведения для выявления множественных аккаунтов и ботов.",
      stats: "Блокировка в реальном времени"
    },
    {
      icon: <Clock className="h-6 w-6" />,
      title: "Временной анализ",
      description: "Отслеживаем подозрительные всплески отзывов, нетипичное время публикации и скорость написания.",
      stats: "Мониторинг 24/7"
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: "Сетевой анализ",
      description: "Выявляем связи между аккаунтами: общие устройства, похожие паттерны, координированные действия.",
      stats: "Граф из 10M+ связей"
    },
    {
      icon: <Receipt className="h-6 w-6" />,
      title: "Верификация покупки",
      description: "Для подтверждённых отзывов проверяем чеки, заказы и историю взаимодействия с бизнесом.",
      stats: "Интеграция с ОФД"
    },
    {
      icon: <Phone className="h-6 w-6" />,
      title: "Верификация автора",
      description: "Подтверждение личности через телефон, email и документы для авторов, получающих вознаграждение.",
      stats: "3 уровня проверки"
    }
  ];

  const prohibitedActions = [
    {
      icon: <UserX className="h-5 w-5" />,
      title: "Фейковые отзывы",
      description: "Публикация отзывов без реального опыта взаимодействия с бизнесом"
    },
    {
      icon: <Bot className="h-5 w-5" />,
      title: "Автоматизация",
      description: "Использование ботов, скриптов и программ для массовой публикации"
    },
    {
      icon: <Users className="h-5 w-5" />,
      title: "Множественные аккаунты",
      description: "Создание нескольких аккаунтов одним человеком для накрутки"
    },
    {
      icon: <TrendingUp className="h-5 w-5" />,
      title: "Заказные отзывы",
      description: "Покупка или продажа отзывов, услуги по накрутке рейтинга"
    },
    {
      icon: <Ban className="h-5 w-5" />,
      title: "Чёрный PR",
      description: "Публикация ложных негативных отзывов о конкурентах"
    },
    {
      icon: <AlertTriangle className="h-5 w-5" />,
      title: "Манипуляции",
      description: "Обмен отзывами, подкуп клиентов за 5 звёзд без права на честное мнение"
    }
  ];

  const consequences = [
    {
      level: "Предупреждение",
      color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
      description: "При первом незначительном нарушении выдаётся предупреждение с объяснением правил"
    },
    {
      level: "Удаление отзыва",
      color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
      description: "Фейковые и нарушающие правила отзывы удаляются без возможности восстановления"
    },
    {
      level: "Блокировка аккаунта",
      color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
      description: "При грубых или повторных нарушениях аккаунт блокируется навсегда"
    },
    {
      level: "Отмена выплат",
      color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
      description: "Авторам отменяются все накопленные вознаграждения при выявлении мошенничества"
    },
    {
      level: "Юридические меры",
      color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
      description: "При масштабном мошенничестве передаём материалы в правоохранительные органы"
    }
  ];

  const businessRules = [
    {
      allowed: true,
      text: "Просить клиентов оставить честный отзыв о реальном опыте"
    },
    {
      allowed: true,
      text: "Предлагать скидку или бонус за отзыв (без указания желаемой оценки)"
    },
    {
      allowed: true,
      text: "Размещать QR-коды и виджеты для удобства клиентов"
    },
    {
      allowed: true,
      text: "Отвечать на отзывы и решать проблемы клиентов"
    },
    {
      allowed: false,
      text: "Требовать только положительные отзывы в обмен на бонус"
    },
    {
      allowed: false,
      text: "Заказывать фейковые отзывы у третьих лиц"
    },
    {
      allowed: false,
      text: "Удалять негативные отзывы без законных оснований"
    },
    {
      allowed: false,
      text: "Публиковать отзывы от имени клиентов без их ведома"
    }
  ];

  const appealProcess = [
    {
      step: 1,
      title: "Подача апелляции",
      description: "Заполните форму с указанием ID отзыва и причины несогласия с решением"
    },
    {
      step: 2,
      title: "Рассмотрение модератором",
      description: "Независимый модератор изучает отзыв, контекст и предоставленные доказательства"
    },
    {
      step: 3,
      title: "Решение в течение 48 часов",
      description: "Вы получите обоснованное решение по email в течение 2 рабочих дней"
    },
    {
      step: 4,
      title: "Повторная апелляция",
      description: "При несогласии можно подать повторную апелляцию, которую рассмотрит старший модератор"
    }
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
            Мы защищаем честность отзывов, чтобы потребители могли доверять рейтингам, а бизнес — строить настоящую репутацию
          </motion.p>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Наши принципы</Badge>
            <h2 className="text-3xl font-display font-bold mb-4">Почему честность — наш приоритет</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Фейковые отзывы вредят всем: потребители принимают неправильные решения, честный бизнес проигрывает мошенникам, а доверие к отзывам падает
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Card className="h-full text-center">
                <CardContent className="p-6">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Eye className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">Прозрачность</h3>
                  <p className="text-muted-foreground text-sm">
                    Мы открыто рассказываем, как работает наша система защиты и какие действия запрещены
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <Card className="h-full text-center">
                <CardContent className="p-6">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Scale className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">Справедливость</h3>
                  <p className="text-muted-foreground text-sm">
                    Каждое решение можно обжаловать. Мы рассматриваем апелляции и признаём свои ошибки
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <Card className="h-full text-center">
                <CardContent className="p-6">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <ShieldCheck className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">Независимость</h3>
                  <p className="text-muted-foreground text-sm">
                    Бизнес не может удалить честный негативный отзыв. Мы защищаем право на правду
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-secondary/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Технологии</Badge>
            <h2 className="text-3xl font-display font-bold mb-4">Как мы выявляем фейки</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Многоуровневая система защиты анализирует каждый отзыв в реальном времени
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {detectionMethods.map((method, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="h-full">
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
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <Badge variant="destructive" className="mb-4">Запрещено</Badge>
            <h2 className="text-3xl font-display font-bold mb-4">Что запрещено на платформе</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Нарушение этих правил ведёт к санкциям вплоть до блокировки аккаунта
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {prohibitedActions.map((action, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="h-full border-destructive/20">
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
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-secondary/30">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Для бизнеса</Badge>
            <h2 className="text-3xl font-display font-bold mb-4">Правила для компаний</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Что можно и нельзя делать бизнесу для сбора отзывов
            </p>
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
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Мера наказания зависит от тяжести и повторности нарушения
            </p>
          </div>

          <div className="space-y-4">
            {consequences.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card>
                  <CardContent className="p-4 flex items-center gap-4">
                    <Badge className={`${item.color} shrink-0`}>{item.level}</Badge>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-secondary/30">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Апелляция</Badge>
            <h2 className="text-3xl font-display font-bold mb-4">Как обжаловать решение</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Если вы считаете, что решение принято ошибочно — вы можете его оспорить
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {appealProcess.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="h-full">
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
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Button size="lg" variant="outline" data-testid="button-submit-appeal">
              <MessageSquare className="mr-2 h-5 w-5" />
              Подать апелляцию
            </Button>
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
                  <Button variant="secondary" size="lg" data-testid="button-report-fraud">
                    <AlertTriangle className="mr-2 h-5 w-5" />
                    Сообщить о нарушении
                  </Button>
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
