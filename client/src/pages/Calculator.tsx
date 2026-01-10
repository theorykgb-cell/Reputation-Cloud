import { useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { motion } from "framer-motion";
import { Calculator as CalcIcon, TrendingDown, TrendingUp, AlertTriangle, Star, Users, Wallet, ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";

export default function Calculator() {
  const [monthlyRevenue, setMonthlyRevenue] = useState<number>(500000);
  const [currentRating, setCurrentRating] = useState<number>(3.5);
  const [reviewCount, setReviewCount] = useState<number>(50);
  const [showResults, setShowResults] = useState(false);

  const calculateLosses = () => {
    const ratingImpact = (5 - currentRating) * 0.09;
    const reviewCountFactor = Math.max(0.5, 1 - (reviewCount / 200));
    const baseLoss = monthlyRevenue * ratingImpact * reviewCountFactor;
    
    const monthlyLoss = Math.round(baseLoss);
    const yearlyLoss = monthlyLoss * 12;
    
    const potentialRating = Math.min(5, currentRating + 0.8);
    const potentialGain = Math.round(monthlyRevenue * 0.15);
    
    const lostCustomers = Math.round((monthlyRevenue / 5000) * ratingImpact * 10);
    
    return {
      monthlyLoss,
      yearlyLoss,
      potentialGain,
      potentialRating,
      lostCustomers,
      conversionLoss: Math.round(ratingImpact * 100)
    };
  };

  const results = calculateLosses();

  const handleCalculate = () => {
    setShowResults(true);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          <div className="text-center mb-10">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 text-white mb-4"
            >
              <CalcIcon className="h-8 w-8" />
            </motion.div>
            <h1 className="text-4xl font-display font-bold mb-4">
              Сколько вы <span className="text-red-500">теряете</span> из-за плохих отзывов?
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Узнайте реальную стоимость низкого рейтинга для вашего бизнеса. 
              Исследования показывают, что каждая звезда рейтинга влияет на выручку до 9%
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-primary" />
                  Данные вашего бизнеса
                </CardTitle>
                <CardDescription>
                  Введите информацию для расчёта потерь
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="revenue">Месячная выручка (₽)</Label>
                  <Input
                    id="revenue"
                    type="number"
                    value={monthlyRevenue}
                    onChange={(e) => setMonthlyRevenue(Number(e.target.value))}
                    className="h-12 text-lg"
                    data-testid="input-monthly-revenue"
                  />
                  <p className="text-xs text-muted-foreground">
                    Приблизительная месячная выручка вашего бизнеса
                  </p>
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

                <Button 
                  size="lg" 
                  className="w-full h-14 text-lg bg-gradient-to-r from-primary to-accent"
                  onClick={handleCalculate}
                  data-testid="button-calculate"
                >
                  <CalcIcon className="mr-2 h-5 w-5" />
                  Рассчитать потери
                </Button>
              </CardContent>
            </Card>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: showResults ? 1 : 0.3, x: 0 }}
              className="space-y-4"
            >
              <Card className={`border-2 ${showResults ? 'border-red-500/50 bg-red-50/50 dark:bg-red-950/20' : ''}`}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-red-600">
                    <TrendingDown className="h-5 w-5" />
                    Ваши потери
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-red-100/50 dark:bg-red-900/20 rounded-xl">
                      <div className="text-3xl font-bold text-red-600" data-testid="stat-monthly-loss">
                        {showResults ? formatCurrency(results.monthlyLoss) : '—'}
                      </div>
                      <div className="text-sm text-muted-foreground">в месяц</div>
                    </div>
                    <div className="text-center p-4 bg-red-100/50 dark:bg-red-900/20 rounded-xl">
                      <div className="text-3xl font-bold text-red-600" data-testid="stat-yearly-loss">
                        {showResults ? formatCurrency(results.yearlyLoss) : '—'}
                      </div>
                      <div className="text-sm text-muted-foreground">в год</div>
                    </div>
                  </div>
                  
                  {showResults && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-2 pt-2"
                    >
                      <div className="flex items-center gap-2 text-sm">
                        <AlertTriangle className="h-4 w-4 text-orange-500" />
                        <span>Снижение конверсии: <strong>~{results.conversionLoss}%</strong></span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4 text-orange-500" />
                        <span>Потеряно клиентов: <strong>~{results.lostCustomers}/мес</strong></span>
                      </div>
                    </motion.div>
                  )}
                </CardContent>
              </Card>

              <Card className={`border-2 ${showResults ? 'border-green-500/50 bg-green-50/50 dark:bg-green-950/20' : ''}`}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-green-600">
                    <TrendingUp className="h-5 w-5" />
                    Потенциал роста
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center p-4 bg-green-100/50 dark:bg-green-900/20 rounded-xl">
                    <div className="text-3xl font-bold text-green-600" data-testid="stat-potential-gain">
                      {showResults ? `+${formatCurrency(results.potentialGain)}` : '—'}
                    </div>
                    <div className="text-sm text-muted-foreground">дополнительно в месяц</div>
                  </div>
                  
                  {showResults && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-2 pt-2"
                    >
                      <div className="flex items-center gap-2 text-sm">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span>Целевой рейтинг: <strong>{results.potentialRating.toFixed(1)}</strong></span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-green-600">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>С Wikick это возможно за 3-6 месяцев</span>
                      </div>
                    </motion.div>
                  )}
                </CardContent>
              </Card>

              {showResults && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Link href="/auth">
                    <Button 
                      size="lg" 
                      className="w-full h-14 text-lg bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                      data-testid="button-start-free"
                    >
                      Начать бесплатно
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <p className="text-center text-xs text-muted-foreground mt-2">
                    Бесплатный тариф навсегда. Без карты.
                  </p>
                </motion.div>
              )}
            </motion.div>
          </div>

          {showResults && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-12"
            >
              <Card className="glass-card">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold mb-6 text-center">Как Wikick поможет увеличить рейтинг?</h3>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="text-center p-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                        <span className="text-xl font-bold text-primary">1</span>
                      </div>
                      <h4 className="font-semibold mb-2">Собирайте больше отзывов</h4>
                      <p className="text-sm text-muted-foreground">
                        QR-коды и виджеты для легкого сбора отзывов от довольных клиентов
                      </p>
                    </div>
                    <div className="text-center p-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                        <span className="text-xl font-bold text-primary">2</span>
                      </div>
                      <h4 className="font-semibold mb-2">Отвечайте на негатив</h4>
                      <p className="text-sm text-muted-foreground">
                        ИИ-помощник поможет составить профессиональные ответы на негативные отзывы
                      </p>
                    </div>
                    <div className="text-center p-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                        <span className="text-xl font-bold text-primary">3</span>
                      </div>
                      <h4 className="font-semibold mb-2">Анализируйте тренды</h4>
                      <p className="text-sm text-muted-foreground">
                        Отслеживайте настроения клиентов и улучшайте сервис на основе данных
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          <div className="mt-8 text-center text-xs text-muted-foreground">
            <p>* Расчёт основан на исследованиях Harvard Business Review и Yelp, показывающих влияние рейтинга на выручку.</p>
            <p>Фактические результаты могут отличаться в зависимости от отрасли и региона.</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
