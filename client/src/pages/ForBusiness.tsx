import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Star, BarChart3, MessageSquare, QrCode, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function ForBusiness() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero */}
      <section className="pt-24 pb-16 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-display font-bold mb-6"
          >
            Управляйте репутацией <span className="text-primary">профессионально</span>
          </motion.h1>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Инструменты для сбора отзывов, глубокая аналитика и автоматизация ответов — всё в одной платформе.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/api/login">
              <Button size="lg" className="h-14 px-8 rounded-xl text-lg font-bold">
                Начать сейчас
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="h-14 px-8 rounded-xl text-lg">
              Узнать больше
            </Button>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-display font-bold text-center mb-16">Тарифные планы</h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <PricingCard 
              name="Free"
              price="0"
              description="Для малого бизнеса и стартапов"
              features={["Базовый профиль", "Сбор отзывов", "Публичные ответы"]}
            />
            <PricingCard 
              name="Pro"
              price="49"
              description="Для растущих компаний"
              features={["Всё в Free", "AI-аналитика настроений", "Приватные ответы", "Генератор QR-кодов"]}
              highlighted={true}
            />
            <PricingCard 
              name="Business"
              price="99"
              description="Для крупных организаций"
              features={["Всё в Pro", "API интеграция", "Виджеты для сайта", "Приоритетная поддержка"]}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function PricingCard({ name, price, description, features, highlighted = false }: any) {
  return (
    <Card className={`p-8 border-border/50 relative ${highlighted ? 'ring-2 ring-primary shadow-xl scale-105' : 'shadow-lg'}`}>
      {highlighted && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full uppercase">
          Популярный
        </span>
      )}
      <div className="mb-8">
        <h3 className="text-xl font-bold mb-2">{name}</h3>
        <div className="flex items-baseline gap-1 mb-2">
          <span className="text-4xl font-bold">${price}</span>
          <span className="text-muted-foreground">/мес</span>
        </div>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <ul className="space-y-4 mb-8">
        {features.map((f: string) => (
          <li key={f} className="flex items-center gap-3 text-sm">
            <Check size={16} className="text-primary" />
            {f}
          </li>
        ))}
      </ul>
      <Link href="/api/login">
        <Button className="w-full h-12 rounded-xl font-bold" variant={highlighted ? "default" : "outline"}>
          Выбрать план
        </Button>
      </Link>
    </Card>
  );
}
