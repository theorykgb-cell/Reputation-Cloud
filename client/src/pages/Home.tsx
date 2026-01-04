import { useState, useRef, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Star, ShieldCheck, BarChart3, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { useBusinesses, useBusinessSuggestions } from "@/hooks/use-business";
import { Link, useLocation } from "wouter";
import { Card } from "@/components/ui/card";

export default function Home() {
  const { data: businesses } = useBusinesses();
  const [searchTerm, setSearchTerm] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { data: suggestions } = useBusinessSuggestions(searchTerm);
  const searchRef = useRef<HTMLDivElement>(null);
  const [, navigate] = useLocation();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = () => {
    if (searchTerm.trim()) {
      navigate(`/businesses?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent -z-10" />
        <div className="absolute right-0 top-0 w-1/3 h-full bg-accent/5 skew-x-12 -z-10 blur-3xl" />
        
        <div className="container mx-auto px-4 text-center max-w-4xl">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-display font-bold mb-6 tracking-tight"
          >
            Стройте доверие. <span className="text-gradient">Растите быстрее.</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto"
          >
            Комплексная платформа для управления репутацией вашего бизнеса и понимания мнений клиентов с помощью ИИ.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative max-w-lg mx-auto"
            ref={searchRef}
          >
            <div className="flex bg-card p-2 rounded-2xl shadow-lg border border-border/50">
              <Input 
                placeholder="Поиск компании..." 
                className="border-0 shadow-none focus-visible:ring-0 text-lg h-12"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                data-testid="input-home-search"
              />
              <Button size="lg" className="rounded-xl px-8" onClick={handleSearch} data-testid="button-home-search">
                <Search className="mr-2 h-5 w-5" />
                Найти
              </Button>
            </div>
            {showSuggestions && suggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden">
                {suggestions.map((s) => (
                  <Link 
                    key={s.id} 
                    href={`/businesses/${s.id}`}
                    onClick={() => setShowSuggestions(false)}
                  >
                    <div className="flex items-center gap-3 p-3 hover-elevate cursor-pointer" data-testid={`suggestion-${s.id}`}>
                      <div className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center text-sm font-bold text-primary shrink-0">
                        {s.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{s.name}</div>
                        <div className="text-xs text-muted-foreground">{s.category}</div>
                      </div>
                      <div className="flex items-center gap-1 text-sm shrink-0">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>{s.averageRating.toFixed(1)}</span>
                        <span className="text-muted-foreground">({s.reviewCount})</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Star className="h-8 w-8 text-yellow-500" />}
              title="Собирайте отзывы"
              description="Получайте подлинную обратную связь от ваших клиентов для укрепления доверия."
            />
            <FeatureCard 
              icon={<BarChart3 className="h-8 w-8 text-primary" />}
              title="ИИ-аналитика"
              description="Мгновенно понимайте настроения и тренды с помощью нашей панели аналитики."
            />
            <FeatureCard 
              icon={<TrendingUp className="h-8 w-8 text-accent" />}
              title="Улучшайте репутацию"
              description="Отвечайте на отзывы и решайте проблемы, превращая критиков в сторонников."
            />
          </div>
        </div>
      </section>

      {/* Top Businesses */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-display font-bold mb-2">Лучшие компании</h2>
              <p className="text-muted-foreground">Откройте для себя компании, любимые сообществом</p>
            </div>
            <Link href="/businesses" className="text-primary font-medium hover:underline">Смотреть все</Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {businesses?.slice(0, 4).map((business) => (
              <Link key={business.id} href={`/businesses/${business.id}`}>
                <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 border-border/50 overflow-hidden">
                  <div className="h-32 bg-secondary/50 flex items-center justify-center">
                    <div className="w-16 h-16 bg-white rounded-xl shadow-sm flex items-center justify-center text-2xl font-bold text-primary">
                      {business.name?.substring(0, 2).toUpperCase() || "B"}
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{business.name}</h3>
                      {business.verified && <ShieldCheck className="text-green-500 h-5 w-5" />}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{business.description}</p>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span>{(business as any).averageRating?.toFixed(1) || "0.0"}</span>
                      <span className="text-muted-foreground">({(business as any).reviewCount || 0} отзывов)</span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&q=80')] opacity-10 bg-cover bg-center" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl font-display font-bold mb-6">Управляйте репутацией вашего бизнеса</h2>
          <p className="text-xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto">
            Возьмите под контроль свое присутствие в интернете. Отвечайте на отзывы, анализируйте настроения клиентов и развивайте свой бизнес с помощью наших профессиональных инструментов.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/api/login">
              <Button size="lg" variant="secondary" className="text-primary font-bold px-8 h-14 rounded-xl">
                Начать бесплатно
              </Button>
            </Link>
            <Link href="/demo">
              <Button size="lg" variant="outline" className="text-white border-white/20 hover:bg-white/10 px-8 h-14 rounded-xl">
                Посмотреть демо
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="p-8 border-none shadow-lg bg-card/50 backdrop-blur-sm hover:-translate-y-1 transition-transform duration-300">
      <div className="mb-6 p-3 bg-background rounded-xl w-fit shadow-sm">{icon}</div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </Card>
  );
}
