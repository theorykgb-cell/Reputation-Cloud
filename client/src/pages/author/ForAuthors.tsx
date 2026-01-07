import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { FileText, Wallet, Users, Star, ArrowRight, CheckCircle, Clock, CreditCard } from "lucide-react";
import { Navigation } from "@/components/Navigation";

export default function ForAuthors() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <section className="relative py-20 px-6 bg-gradient-to-br from-primary/10 via-background to-background">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Зарабатывайте на отзывах
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Станьте автором на Wikick и получайте <strong className="text-foreground">150 рублей</strong> за каждый написанный отзыв
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/author">
              <Button size="lg" data-testid="button-start-earning">
                Начать зарабатывать
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/businesses">
              <Button variant="outline" size="lg" data-testid="button-view-businesses">
                Смотреть компании
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Как это работает</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">1. Регистрация</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Зарегистрируйтесь как автор в личном кабинете. Это бесплатно и займет минуту.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">2. Пишите отзывы</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Находите компании и оставляйте честные, развернутые отзывы о товарах и услугах.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Wallet className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">3. Получайте деньги</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  За каждый опубликованный отзыв на ваш баланс начисляется 150 рублей.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <CreditCard className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">4. Выводите средства</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Накопив 5000 рублей, выведите на карту или электронный кошелек.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 px-6 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Сколько можно заработать</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card data-testid="card-earnings-casual">
              <CardHeader>
                <CardTitle className="text-lg">Новичок</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary mb-2">4 500 руб/мес</div>
                <p className="text-muted-foreground mb-4">1 отзыв в день</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    30 отзывов в месяц
                  </li>
                  <li className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    10-15 минут в день
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-primary" data-testid="card-earnings-active">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-lg">Активный автор</CardTitle>
                  <Star className="h-5 w-5 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary mb-2">15 000 руб/мес</div>
                <p className="text-muted-foreground mb-4">3-4 отзыва в день</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    100 отзывов в месяц
                  </li>
                  <li className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    1-2 часа в день
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card data-testid="card-earnings-pro">
              <CardHeader>
                <CardTitle className="text-lg">Профессионал</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary mb-2">45 000 руб/мес</div>
                <p className="text-muted-foreground mb-4">10 отзывов в день</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    300 отзывов в месяц
                  </li>
                  <li className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    Полная занятость
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Требования к отзывам</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="pt-6">
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                    <span>Минимум 100 символов текста</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                    <span>Честная оценка от 1 до 5 звезд</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                    <span>Описание реального опыта</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                    <span>Грамотный русский язык</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                    <span>Уникальный контент</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                    <span>Один отзыв на одну компанию</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                    <span>Без оскорблений и нецензурной лексики</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                    <span>Подтверждение покупки приветствуется</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 px-6 bg-primary/5">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Готовы начать?</h2>
          <p className="text-muted-foreground mb-8">
            Присоединяйтесь к тысячам авторов, которые уже зарабатывают на своих отзывах
          </p>
          <Link href="/author">
            <Button size="lg" data-testid="button-register-now">
              Зарегистрироваться как автор
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
