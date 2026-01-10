import { Navigation } from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Quote, TrendingUp, Target, Lightbulb, Trophy } from "lucide-react";
import { Link, useParams } from "wouter";
import { caseStudies } from "./CaseStudies";

export default function CaseStudyDetail() {
  const params = useParams<{ id: string }>();
  const study = caseStudies.find(s => s.id === params.id);
  
  if (!study) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">Кейс не найден</h1>
          <Link href="/cases">
            <Button>Вернуться к кейсам</Button>
          </Link>
        </div>
      </div>
    );
  }

  const currentIndex = caseStudies.findIndex(s => s.id === params.id);
  const prevStudy = currentIndex > 0 ? caseStudies[currentIndex - 1] : null;
  const nextStudy = currentIndex < caseStudies.length - 1 ? caseStudies[currentIndex + 1] : null;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <article className="pt-20 pb-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Link href="/cases">
              <Button variant="ghost" className="mb-6" data-testid="button-back-cases">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Все кейсы
              </Button>
            </Link>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                {study.icon}
              </div>
              <div>
                <Badge variant="secondary" className="mb-1">{study.category}</Badge>
                <div className="font-medium text-muted-foreground">{study.business}</div>
              </div>
            </div>

            <h1 className="text-3xl md:text-4xl font-display font-bold mb-6">
              {study.title}
            </h1>

            <p className="text-xl text-muted-foreground mb-8">
              {study.summary}
            </p>

            <div className="grid md:grid-cols-3 gap-4 mb-12">
              {study.metrics.map((metric, i) => (
                <Card key={i} className="text-center">
                  <CardContent className="p-6">
                    <div className={`text-3xl font-bold ${metric.color}`}>{metric.value}</div>
                    <div className="text-sm text-muted-foreground mt-1">{metric.label}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-8"
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                    <Target className="h-5 w-5 text-red-600" />
                  </div>
                  <h2 className="text-xl font-bold">Проблема</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {study.challenge}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <Lightbulb className="h-5 w-5 text-blue-600" />
                  </div>
                  <h2 className="text-xl font-bold">Решение с Wikick</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {study.solution}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <Trophy className="h-5 w-5 text-green-600" />
                  </div>
                  <h2 className="text-xl font-bold">Результаты</h2>
                </div>
                <ul className="space-y-3">
                  {study.results.map((result, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{result}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {study.quote && (
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-6">
                  <Quote className="h-8 w-8 text-primary/40 mb-4" />
                  <blockquote className="text-lg italic mb-4">
                    "{study.quote}"
                  </blockquote>
                  {study.quoteAuthor && (
                    <div className="text-sm font-medium text-muted-foreground">
                      — {study.quoteAuthor}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-12"
          >
            <Card className="bg-gradient-to-r from-primary to-accent text-white">
              <CardContent className="p-8 text-center">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-80" />
                <h3 className="text-2xl font-bold mb-2">Хотите таких же результатов?</h3>
                <p className="opacity-90 mb-6 max-w-lg mx-auto">
                  Начните управлять репутацией вашего бизнеса уже сегодня. Бесплатный тариф — навсегда.
                </p>
                <a href="/api/login">
                  <Button size="lg" variant="secondary" className="h-14 px-8 text-lg font-bold" data-testid="button-start-detail">
                    Начать бесплатно
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </a>
              </CardContent>
            </Card>
          </motion.div>

          <div className="flex justify-between mt-12 pt-8 border-t">
            {prevStudy ? (
              <Link href={`/cases/${prevStudy.id}`}>
                <Button variant="ghost" data-testid="button-prev-case">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  <span className="hidden md:inline">{prevStudy.business}</span>
                  <span className="md:hidden">Назад</span>
                </Button>
              </Link>
            ) : <div />}
            
            {nextStudy && (
              <Link href={`/cases/${nextStudy.id}`}>
                <Button variant="ghost" data-testid="button-next-case">
                  <span className="hidden md:inline">{nextStudy.business}</span>
                  <span className="md:hidden">Далее</span>
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
