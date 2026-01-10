import { useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Check, X, Star, BarChart3, MessageSquare, QrCode, ArrowRight, Sparkles, Shield, Code, Headphones, Users, Crown, Building2, Zap, TrendingUp, Calculator, TrendingDown, AlertTriangle, Wallet } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

const pricingPlans = [
  {
    id: 'free',
    name: 'Бесплатный',
    price: 0,
    period: 'навсегда',
    description: 'Для начала работы с платформой',
    features: [
      { text: 'Базовый профиль компании', included: true },
      { text: 'Сбор до 10 отзывов в месяц', included: true },
      { text: 'Публичные ответы на отзывы', included: true },
      { text: 'Отображение на карте', included: true },
      { text: 'AI-аналитика настроений', included: false },
      { text: 'Приватные ответы клиентам', included: false },
      { text: 'QR-код для сбора отзывов', included: false },
      { text: 'Виджет для сайта', included: false },
    ],
  },
  {
    id: 'pro',
    name: 'Профессионал',
    price: 2990,
    period: 'месяц',
    description: 'Для растущих компаний',
    highlighted: true,
    badge: 'Популярный',
    features: [
      { text: 'Всё из бесплатного плана', included: true },
      { text: 'Безлимитный сбор отзывов', included: true },
      { text: 'AI-аналитика настроений', included: true },
      { text: 'Приватные ответы клиентам', included: true },
      { text: 'QR-код для сбора отзывов', included: true },
      { text: 'Подробная статистика NPS', included: true },
      { text: 'Экспорт данных в Excel', included: true },
      { text: 'Виджет для сайта', included: false },
    ],
  },
  {
    id: 'business',
    name: 'Бизнес',
    price: 7990,
    period: 'месяц',
    description: 'Для крупных организаций',
    badge: 'Максимум',
    features: [
      { text: 'Всё из плана Профессионал', included: true },
      { text: 'Виджет для встраивания на сайт', included: true },
      { text: 'API-интеграция', included: true },
      { text: 'Мульти-локации (до 10)', included: true },
      { text: 'Командный доступ (до 5 сотр.)', included: true },
      { text: 'Белый лейбл виджетов', included: true },
      { text: 'Приоритетная поддержка 24/7', included: true },
      { text: 'Персональный менеджер', included: true },
    ],
  },
];

const advantages = [
  {
    icon: <BarChart3 className="w-8 h-8" />,
    title: 'Глубокая аналитика',
    description: 'Отслеживайте тренды, настроения клиентов и NPS в режиме реального времени',
  },
  {
    icon: <Sparkles className="w-8 h-8" />,
    title: 'AI-анализ настроений',
    description: 'Автоматическая классификация отзывов на позитивные, нейтральные и негативные',
  },
  {
    icon: <QrCode className="w-8 h-8" />,
    title: 'QR-коды',
    description: 'Генерируйте уникальные QR-коды для сбора отзывов в точках продаж',
  },
  {
    icon: <Code className="w-8 h-8" />,
    title: 'Виджеты для сайта',
    description: 'Встраивайте отзывы прямо на ваш сайт с помощью готовых виджетов',
  },
  {
    icon: <Shield className="w-8 h-8" />,
    title: 'Модерация',
    description: 'Полный контроль над публикуемыми отзывами с возможностью приватных ответов',
  },
  {
    icon: <TrendingUp className="w-8 h-8" />,
    title: 'Рост репутации',
    description: 'Улучшайте рейтинг компании и привлекайте новых клиентов',
  },
];

function LossCalculator() {
  const [monthlyRevenue, setMonthlyRevenue] = useState<number>(500000);
  const [currentRating, setCurrentRating] = useState<number>(3.5);
  const [reviewCount, setReviewCount] = useState<number>(50);

  const ratingImpact = (5 - currentRating) * 0.09;
  const reviewCountFactor = Math.max(0.5, 1 - (reviewCount / 200));
  const baseLoss = monthlyRevenue * ratingImpact * reviewCountFactor;
  
  const monthlyLoss = Math.round(baseLoss);
  const yearlyLoss = monthlyLoss * 12;
  
  const ratingGap = 5 - currentRating;
  const achievableImprovement = Math.min(ratingGap, 1.2);
  const potentialRating = Math.min(5, currentRating + achievableImprovement);
  const reviewBonus = reviewCount < 50 ? 0.05 : (reviewCount < 150 ? 0.08 : 0.12);
  const potentialGain = Math.round(monthlyRevenue * (achievableImprovement * 0.09 + reviewBonus));
  
  const lostCustomers = Math.round((monthlyRevenue / 5000) * ratingImpact * 10);
  const conversionLoss = Math.round(ratingImpact * 100);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Данные вашего бизнеса
          </CardTitle>
          <CardDescription>
            Введите параметры для расчёта потерь
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="revenue">Месячная выручка (₽)</Label>
            <Input
              id="revenue"
              type="number"
              value={monthlyRevenue}
              onChange={(e) => setMonthlyRevenue(Number(e.target.value) || 0)}
              className="h-12 text-lg"
              data-testid="input-monthly-revenue"
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label>Текущий рейтинг</Label>
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="font-bold text-lg">{currentRating.toFixed(1)}</span>
              </div>
            </div>
            <Slider
              value={[currentRating]}
              onValueChange={(v) => setCurrentRating(v[0])}
              min={1}
              max={5}
              step={0.1}
              className="py-4"
              data-testid="slider-rating"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>1.0</span>
              <span>3.0</span>
              <span>5.0</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label>Количество отзывов</Label>
              <span className="font-bold">{reviewCount}</span>
            </div>
            <Slider
              value={[reviewCount]}
              onValueChange={(v) => setReviewCount(v[0])}
              min={0}
              max={500}
              step={5}
              className="py-4"
              data-testid="slider-reviews"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0</span>
              <span>250</span>
              <span>500+</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card className="border-2 border-red-500/30 bg-red-50/50 dark:bg-red-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-red-600">
              <TrendingDown className="h-5 w-5" />
              Ваши потери
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-red-100/50 dark:bg-red-900/20 rounded-xl">
                <div className="text-2xl md:text-3xl font-bold text-red-600" data-testid="stat-monthly-loss">
                  {formatCurrency(monthlyLoss)}
                </div>
                <div className="text-sm text-muted-foreground">в месяц</div>
              </div>
              <div className="text-center p-4 bg-red-100/50 dark:bg-red-900/20 rounded-xl">
                <div className="text-2xl md:text-3xl font-bold text-red-600" data-testid="stat-yearly-loss">
                  {formatCurrency(yearlyLoss)}
                </div>
                <div className="text-sm text-muted-foreground">в год</div>
              </div>
            </div>
            
            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2 text-sm">
                <AlertTriangle className="h-4 w-4 text-orange-500" />
                <span>Снижение конверсии: <strong>~{conversionLoss}%</strong></span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-orange-500" />
                <span>Потеряно клиентов: <strong>~{lostCustomers}/мес</strong></span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-green-500/30 bg-green-50/50 dark:bg-green-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-green-600">
              <TrendingUp className="h-5 w-5" />
              Потенциал роста с Wikick
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center p-4 bg-green-100/50 dark:bg-green-900/20 rounded-xl">
              <div className="text-2xl md:text-3xl font-bold text-green-600" data-testid="stat-potential-gain">
                +{formatCurrency(potentialGain)}
              </div>
              <div className="text-sm text-muted-foreground">дополнительно в месяц</div>
            </div>
            
            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2 text-sm">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span>Целевой рейтинг: <strong>{potentialRating.toFixed(1)}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-sm text-green-600">
                <Check className="h-4 w-4" />
                <span>Достижимо за 3-6 месяцев</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function ForBusiness() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero */}
      <section className="pt-24 pb-16 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6"
          >
            <Crown className="w-4 h-4" />
            <span className="text-sm font-medium">Платформа #1 для управления репутацией</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-display font-bold mb-6"
          >
            Управляйте репутацией <span className="text-primary">профессионально</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto"
          >
            Собирайте отзывы, анализируйте настроения клиентов и автоматизируйте работу с репутацией — всё в одной платформе.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex justify-center gap-4 flex-wrap"
          >
            <a href="/api/login">
              <Button size="lg" className="h-14 px-8 rounded-xl text-lg font-bold" data-testid="button-start-now">
                Начать бесплатно
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </a>
            <a href="#pricing">
              <Button size="lg" variant="outline" className="h-14 px-8 rounded-xl text-lg" data-testid="button-view-pricing">
                Тарифы
              </Button>
            </a>
          </motion.div>
        </div>
      </section>

      {/* Advantages */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-display font-bold text-center mb-4">Преимущества платформы</h2>
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            Wikick предоставляет полный набор инструментов для управления репутацией вашего бизнеса
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {advantages.map((adv, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="h-full">
                  <CardContent className="pt-6">
                    <div className="text-primary mb-4">{adv.icon}</div>
                    <h3 className="text-lg font-bold mb-2">{adv.title}</h3>
                    <p className="text-muted-foreground text-sm">{adv.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Calculator Section */}
      <section id="calculator" className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 text-white mb-4">
              <Calculator className="h-7 w-7" />
            </div>
            <h2 className="text-3xl font-display font-bold mb-4">
              Сколько вы <span className="text-red-500">теряете</span> из-за плохих отзывов?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Исследования показывают, что каждая звезда рейтинга влияет на выручку до 9%. 
              Рассчитайте свои потери прямо сейчас.
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="max-w-4xl mx-auto"
          >
            <LossCalculator />
          </motion.div>
          
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center text-xs text-muted-foreground mt-6"
          >
            * Расчёт основан на исследованиях Harvard Business Review. Результаты могут отличаться.
          </motion.p>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-display font-bold text-center mb-4">Тарифные планы</h2>
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            Выберите план, который подходит вашему бизнесу. Начните бесплатно и масштабируйтесь по мере роста.
          </p>
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricingPlans.map((plan, idx) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <PricingCard plan={plan} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What you get section */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-display font-bold text-center mb-12">Что получает ваша компания</h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary" />
                  Профиль компании
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-muted-foreground text-sm">
                  Создайте привлекательный профиль с логотипом, описанием, фотографиями и контактной информацией. 
                  Ваша компания будет отображаться на карте и в поиске.
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Загрузка логотипа и обложки</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Отображение на интерактивной карте</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Рейтинг и отзывы</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  Управление отзывами
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-muted-foreground text-sm">
                  Модерируйте отзывы, отвечайте клиентам публично или приватно. 
                  Превращайте недовольных клиентов в лояльных.
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Модерация перед публикацией</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Публичные и приватные ответы</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Уведомления о новых отзывах</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  Аналитика и NPS
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-muted-foreground text-sm">
                  Отслеживайте динамику рейтинга, анализируйте тренды и понимайте настроения клиентов 
                  с помощью AI-аналитики.
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Графики и тренды</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> AI-анализ настроений</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Расчёт NPS</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-primary" />
                  Инструменты сбора
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-muted-foreground text-sm">
                  Используйте QR-коды в точках продаж и виджеты на сайте для активного 
                  сбора отзывов от клиентов.
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Генератор QR-кодов</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Виджеты для сайта</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> API-интеграция</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-display font-bold mb-4">Готовы начать?</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Присоединяйтесь к тысячам компаний, которые уже управляют своей репутацией с Wikick
          </p>
          <a href="/api/login">
            <Button size="lg" className="h-14 px-10 rounded-xl text-lg font-bold" data-testid="button-cta-start">
              Начать бесплатно
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </a>
        </div>
      </section>
    </div>
  );
}

function PricingCard({ plan }: { plan: typeof pricingPlans[0] }) {
  return (
    <Card className={`relative overflow-visible h-full flex flex-col ${
      plan.highlighted 
        ? 'ring-2 ring-primary shadow-xl md:scale-105 z-10' 
        : 'shadow-lg'
    }`} data-testid={`card-pricing-${plan.id}`}>
      {plan.badge && (
        <Badge 
          className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1"
          variant={plan.highlighted ? 'default' : 'secondary'}
        >
          {plan.badge}
        </Badge>
      )}
      <CardHeader className="pt-8">
        <CardTitle className="text-xl">{plan.name}</CardTitle>
        <p className="text-sm text-muted-foreground">{plan.description}</p>
        <div className="pt-4">
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold">
              {plan.price === 0 ? 'Бесплатно' : `${plan.price.toLocaleString()}`}
            </span>
            {plan.price > 0 && (
              <span className="text-muted-foreground">руб/{plan.period}</span>
            )}
          </div>
          {plan.price > 0 && (
            <p className="text-sm text-muted-foreground mt-1">
              ~{Math.round(plan.price / 30)} руб/день
            </p>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <ul className="space-y-3 flex-1">
          {plan.features.map((feature, idx) => (
            <li 
              key={idx} 
              className={`flex items-center gap-3 text-sm ${
                feature.included ? '' : 'text-muted-foreground'
              }`}
            >
              {feature.included ? (
                <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
              ) : (
                <X className="w-4 h-4 text-muted-foreground/50 flex-shrink-0" />
              )}
              <span className={feature.included ? '' : 'line-through'}>{feature.text}</span>
            </li>
          ))}
        </ul>
        <a href="/api/login" className="mt-6 block">
          <Button 
            className="w-full h-12 rounded-xl font-bold" 
            variant={plan.highlighted ? "default" : "outline"}
            data-testid={`button-select-${plan.id}`}
          >
            {plan.price === 0 ? 'Начать бесплатно' : 'Выбрать план'}
          </Button>
        </a>
      </CardContent>
    </Card>
  );
}
