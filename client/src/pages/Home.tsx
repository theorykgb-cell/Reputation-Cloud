import { useState, useRef, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { SEO, OrganizationJsonLd } from "@/components/SEO";
import { Input } from "@/components/ui/input";
import { Search, Star, ShieldCheck, BarChart3, TrendingUp, Sparkles, Zap, MessageCircle, ArrowRight, MapPin, ChevronRight } from "lucide-react";
import wikickLogo from "@assets/8c0a1289-d122-4be2-bde5-4ce841e1c9b2_1768023410455.png";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, useScroll, useTransform } from "framer-motion";
import { useBusinesses, useBusinessSuggestions } from "@/hooks/use-business";
import { Link, useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { StarRating } from "@/components/StarRating";
import { YandexMap } from "@/components/YandexMap";
import { useSelectedCity } from "@/contexts/CityContext";

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.22, 0.61, 0.36, 1] }
};

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function Home() {
  const { data: businesses } = useBusinesses();
  const [searchTerm, setSearchTerm] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showStickySearch, setShowStickySearch] = useState(false);
  const { data: suggestions } = useBusinessSuggestions(searchTerm);
  const searchRef = useRef<HTMLDivElement>(null);
  const stickySearchRef = useRef<HTMLDivElement>(null);
  const [, navigate] = useLocation();
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 300], [1, 0.95]);
  const { selectedCity } = useSelectedCity();

  useEffect(() => {
    const handleScroll = () => {
      setShowStickySearch(window.scrollY > 200);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const mapCenter: [number, number] = selectedCity 
    ? [selectedCity.latitude, selectedCity.longitude] 
    : [55.7558, 37.6173];
  const mapZoom = selectedCity ? 12 : 10;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        searchRef.current && !searchRef.current.contains(target) &&
        stickySearchRef.current && !stickySearchRef.current.contains(target)
      ) {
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
    <div className="min-h-screen bg-background flex flex-col overflow-x-hidden">
      <SEO 
        title="Wikick — Платформа управления репутацией бизнеса"
        description="Найдите проверенные компании, читайте реальные отзывы клиентов. Wikick — платформа для бизнеса и потребителей. Отзывы, рейтинги, аналитика репутации."
        canonicalUrl="/"
        keywords={['отзывы о компаниях', 'рейтинг компаний', 'управление репутацией', 'бизнес отзывы', 'проверенные компании']}
      />
      <OrganizationJsonLd />
      <Navigation />

      {/* Sticky Search Bar */}
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: showStickySearch ? 0 : -100, opacity: showStickySearch ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b shadow-sm py-3"
        ref={stickySearchRef}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 max-w-xl mx-auto">
            <div className="flex-1 relative">
              <Input 
                placeholder="Найти компанию..." 
                className="h-11 pr-4 bg-secondary/50"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                data-testid="input-sticky-search"
              />
              {showSuggestions && suggestions && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-card border rounded-lg shadow-lg z-50 overflow-hidden">
                  {suggestions.map((s) => (
                    <Link 
                      key={s.id} 
                      href={`/businesses/${s.id}`}
                      onClick={() => setShowSuggestions(false)}
                    >
                      <div className="flex items-center gap-3 p-3 hover:bg-secondary/50 cursor-pointer transition-colors" data-testid={`sticky-suggestion-${s.id}`}>
                        <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg flex items-center justify-center text-xs font-bold text-primary shrink-0">
                          {s.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate text-sm">{s.name}</div>
                          <div className="text-xs text-muted-foreground">{s.category}</div>
                        </div>
                        <StarRating rating={s.averageRating} size="sm" showValue animated={false} />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <Button className="h-11 px-6 bg-gradient-to-r from-primary to-accent hover:opacity-90 border-0" onClick={handleSearch} data-testid="button-sticky-search">
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Hero Section */}
      <motion.section 
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="relative pt-20 pb-32 overflow-hidden"
      >
        {/* Animated Background Elements */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl float-animation" />
          <div className="absolute top-40 right-20 w-96 h-96 bg-accent/15 rounded-full blur-3xl float-animation" style={{ animationDelay: '-2s' }} />
          <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-primary/10 rounded-full blur-3xl float-animation" style={{ animationDelay: '-4s' }} />
        </div>
        
        <div className="container mx-auto px-4 text-center max-w-4xl relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-8"
          >
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Платформа нового поколения</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl md:text-7xl font-display font-bold mb-6 tracking-tight leading-tight"
          >
            Управляйте <span className="text-gradient">репутацией</span> с легкостью
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed"
          >
            Wikick помогает бизнесу собирать отзывы, анализировать настроения клиентов и строить доверие с помощью ИИ
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="relative max-w-xl mx-auto"
            ref={searchRef}
          >
            <div className="flex glass-card p-2">
              <Input 
                placeholder="Найти компанию..." 
                className="border-0 shadow-none focus-visible:ring-0 text-lg h-14 bg-transparent"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                data-testid="input-home-search"
              />
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button size="lg" className="rounded-xl px-8 h-14 bg-gradient-to-r from-primary to-accent hover:opacity-90 border-0" onClick={handleSearch} data-testid="button-home-search">
                  <Search className="mr-2 h-5 w-5" />
                  Найти
                </Button>
              </motion.div>
            </div>
            {showSuggestions && suggestions && suggestions.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-0 right-0 mt-2 glass-card z-50 overflow-hidden"
              >
                {suggestions.map((s, i) => (
                  <Link 
                    key={s.id} 
                    href={`/businesses/${s.id}`}
                    onClick={() => setShowSuggestions(false)}
                  >
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-3 p-4 hover:bg-secondary/50 cursor-pointer transition-colors" 
                      data-testid={`suggestion-${s.id}`}
                    >
                      <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center text-sm font-bold text-primary shrink-0">
                        {s.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold truncate">{s.name}</div>
                        <div className="text-xs text-muted-foreground">{s.category}</div>
                      </div>
                      <div className="shrink-0">
                        <StarRating rating={s.averageRating} size="sm" showValue animated={false} />
                      </div>
                    </motion.div>
                  </Link>
                ))}
              </motion.div>
            )}
          </motion.div>

          {/* Stats */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="flex justify-center gap-12 mt-16"
          >
            <StatItem value="10K+" label="Компаний" />
            <StatItem value="500K+" label="Отзывов" />
            <StatItem value="98%" label="Довольных" />
          </motion.div>
        </div>
      </motion.section>

      {/* Features Grid */}
      <motion.section 
        initial="initial"
        whileInView="animate"
        viewport={{ once: true, margin: "-100px" }}
        variants={stagger}
        className="py-24 relative"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-secondary/30 to-transparent -z-10" />
        <div className="container mx-auto px-4">
          <motion.div variants={fadeInUp} className="text-center mb-16">
            <h2 className="text-4xl font-display font-bold mb-4">Все инструменты в одном месте</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Мощные функции для управления репутацией вашего бизнеса</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            <FeatureCard 
              icon={<Star className="h-7 w-7" />}
              title="Сбор отзывов"
              description="QR-коды, виджеты и интеграции для простого сбора обратной связи от клиентов"
              gradient="from-yellow-500/20 to-orange-500/20"
              iconColor="text-yellow-500"
            />
            <FeatureCard 
              icon={<Zap className="h-7 w-7" />}
              title="ИИ-аналитика"
              description="Анализ настроений, NPS и автоматические инсайты для принятия решений"
              gradient="from-primary/20 to-accent/20"
              iconColor="text-primary"
            />
            <FeatureCard 
              icon={<MessageCircle className="h-7 w-7" />}
              title="Модерация"
              description="Отвечайте на отзывы публично или приватно, решайте проблемы быстро"
              gradient="from-green-500/20 to-emerald-500/20"
              iconColor="text-green-500"
            />
          </div>
        </div>
      </motion.section>

      {/* Map Section */}
      <motion.section 
        initial="initial"
        whileInView="animate"
        viewport={{ once: true, margin: "-100px" }}
        variants={stagger}
        className="py-24 relative"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent -z-10" />
        <div className="container mx-auto px-4">
          <motion.div variants={fadeInUp} className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-6">
              <MapPin className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Интерактивная карта</span>
            </div>
            <h2 className="text-4xl font-display font-bold mb-4">Компании рядом с вами</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Найдите проверенные компании в вашем городе на карте</p>
          </motion.div>
          
          <motion.div variants={fadeInUp}>
            <Card className="glass-card border-0 overflow-hidden">
              <div className="flex flex-col lg:flex-row">
                {/* Business List Panel */}
                <div className="lg:w-80 shrink-0 border-b lg:border-b-0 lg:border-r border-border/50">
                  <div className="flex items-center justify-between p-3 border-b border-border/50 bg-secondary/30">
                    <span className="text-sm font-semibold">Компании на карте</span>
                    <Badge variant="secondary" className="text-xs">{businesses?.length || 0}</Badge>
                  </div>
                  <ScrollArea className="h-64 lg:h-[400px]">
                    <div className="divide-y divide-border/30">
                      {businesses?.slice(0, 8).map((business) => (
                        <div 
                          key={business.id} 
                          className="p-3 hover:bg-secondary/30 transition-colors cursor-pointer"
                          onClick={() => navigate(`/businesses/${business.id}`)}
                          data-testid={`map-business-${business.id}`}
                        >
                          <div className="flex items-start gap-2 mb-1.5">
                            <span className="font-semibold text-sm line-clamp-1 flex-1">{business.name}</span>
                            <div className="flex items-center gap-1 shrink-0">
                              {(business as any).subscriptionTier === 'business' && (
                                <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] px-1.5 py-0">
                                  Премиум
                                </Badge>
                              )}
                              {business.verified && (
                                <ShieldCheck className="h-3.5 w-3.5 text-green-500" />
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 mb-1.5">
                            <StarRating rating={(business as any).averageRating || 0} size="sm" animated={false} />
                            <span className="text-xs text-muted-foreground">
                              {((business as any).averageRating || 0).toFixed(1)} · {(business as any).reviewCount || 0} отзывов
                            </span>
                          </div>
                          {(business.city || business.address) && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                              <MapPin className="h-3 w-3 shrink-0" />
                              <span className="line-clamp-1">{business.city}{business.address ? `, ${business.address}` : ''}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <Button 
                              size="sm" 
                              className="h-7 text-xs flex-1 bg-gradient-to-r from-primary to-accent border-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/businesses/${business.id}`);
                              }}
                            >
                              Подробнее
                              <ChevronRight className="h-3 w-3 ml-1" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
                
                {/* Map */}
                <div className="flex-1 min-h-[300px] lg:min-h-0">
                  <YandexMap 
                    className="h-[300px] lg:h-[450px]"
                    center={mapCenter}
                    zoom={mapZoom}
                    showControls={true}
                    markers={businesses?.map(b => ({
                      id: b.id,
                      latitude: (b as any).latitude || 55.7558 + (Math.random() - 0.5) * 0.1,
                      longitude: (b as any).longitude || 37.6173 + (Math.random() - 0.5) * 0.1,
                      title: b.name,
                      description: `${(b as any).averageRating?.toFixed(1) || '0.0'} — ${(b as any).reviewCount || 0} отзывов`,
                      isPremium: (b as any).subscriptionTier === 'business',
                      onClick: () => navigate(`/businesses/${b.id}`),
                    })) || []}
                  />
                </div>
              </div>
            </Card>
          </motion.div>
          
          <motion.div variants={fadeInUp} className="flex justify-center mt-8">
            <Link href="/map">
              <Button variant="outline" className="gap-2 rounded-xl">
                <MapPin className="h-4 w-4" />
                Открыть полную карту
              </Button>
            </Link>
          </motion.div>
        </div>
      </motion.section>

      {/* Top Businesses */}
      <motion.section 
        initial="initial"
        whileInView="animate"
        viewport={{ once: true, margin: "-100px" }}
        variants={stagger}
        className="py-24 bg-secondary/30"
      >
        <div className="container mx-auto px-4">
          <motion.div variants={fadeInUp} className="text-center mb-12">
            <h2 className="text-4xl font-display font-bold mb-3">Топ компаний</h2>
            <p className="text-muted-foreground text-lg">Лучшие компании с высоким рейтингом репутации</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {businesses?.slice(0, 6).map((business, i) => (
              <motion.div key={business.id} variants={fadeInUp} custom={i}>
                <Link href={`/businesses/${business.id}`}>
                  <Card className="group cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-card border">
                    <div className="relative h-44 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 overflow-hidden">
                      {business.coverImageUrl ? (
                        <img 
                          src={business.coverImageUrl.startsWith('/objects') ? business.coverImageUrl : business.coverImageUrl} 
                          alt={business.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
                          <div className="w-16 h-16 bg-card rounded-2xl shadow-lg flex items-center justify-center text-xl font-bold text-primary">
                            {business.name?.substring(0, 2).toUpperCase() || "B"}
                          </div>
                        </div>
                      )}
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <Badge className="bg-white/90 dark:bg-black/70 text-foreground border-0 backdrop-blur-sm text-xs font-medium">
                          {business.category}
                        </Badge>
                      </div>
                      {business.verified && (
                        <Badge className="absolute top-3 right-3 bg-green-500/90 text-white border-0 backdrop-blur-sm text-xs gap-1">
                          <ShieldCheck className="h-3 w-3" />
                          Verified
                        </Badge>
                      )}
                      {((business as any).averageRating || 0) > 4 && (
                        <Badge className="absolute bottom-3 right-3 bg-green-500 text-white border-0 text-xs font-bold">
                          +{Math.floor(Math.random() * 20 + 5)}%
                        </Badge>
                      )}
                      {/* Company Logo - Centered */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        {business.logoUrl ? (
                          <img 
                            src={business.logoUrl} 
                            alt={business.name}
                            className="w-20 h-20 rounded-2xl object-cover border-2 border-white/50 shadow-lg bg-card"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-2xl bg-white shadow-lg flex items-center justify-center text-3xl font-bold text-primary">
                            {business.name?.substring(0, 2).toUpperCase() || "B"}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-lg group-hover:text-primary transition-colors line-clamp-1 mb-1">
                        {business.name}
                      </h3>
                      {business.address && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span className="line-clamp-1">{business.address}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <StarRating rating={(business as any).averageRating || 0} size="sm" animated={false} />
                          <span className="text-sm font-medium">{((business as any).averageRating || 0).toFixed(1)}</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>{(business as any).reviewCount || 0}</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
          
          <motion.div variants={fadeInUp} className="flex justify-center mt-10">
            <Link href="/businesses">
              <Button variant="outline" className="gap-2 rounded-xl px-8">
                Смотреть все компании <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="py-24 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-accent" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&q=80')] opacity-10 bg-cover bg-center mix-blend-overlay" />
        
        {/* Animated orbs */}
        <div className="absolute top-10 left-10 w-40 h-40 bg-white/10 rounded-full blur-2xl float-animation" />
        <div className="absolute bottom-10 right-20 w-60 h-60 bg-white/10 rounded-full blur-3xl float-animation" style={{ animationDelay: '-3s' }} />
        
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-display font-bold mb-6 text-white"
          >
            Готовы расти?
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-xl text-white/80 mb-10 max-w-2xl mx-auto"
          >
            Присоединяйтесь к тысячам компаний, которые уже управляют своей репутацией с Wikick
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="flex justify-center gap-4 flex-wrap"
          >
            <a href="/auth">
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button size="lg" variant="secondary" className="font-bold px-10 h-14 rounded-xl shadow-xl">
                  Начать бесплатно
                </Button>
              </motion.div>
            </a>
            <Link href="/for-business">
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button size="lg" variant="outline" className="text-white border-white/30 hover:bg-white/10 px-10 h-14 rounded-xl backdrop-blur-sm">
                  Узнать больше
                </Button>
              </motion.div>
            </Link>
          </motion.div>
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <img src={wikickLogo} alt="Wikick" className="h-32 w-auto" />
            </div>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <Link href="/for-business" className="text-muted-foreground hover:text-foreground transition-colors">Для бизнеса</Link>
              <Link href="/cases" className="text-muted-foreground hover:text-foreground transition-colors">Кейсы</Link>
              <Link href="/anti-fraud" className="text-muted-foreground hover:text-foreground transition-colors">Антифрод</Link>
              <Link href="/for-authors" className="text-muted-foreground hover:text-foreground transition-colors">Авторам</Link>
            </div>
            <p className="text-sm text-muted-foreground">2026 Wikick. Все права защищены.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-3xl font-display font-bold text-gradient">{value}</div>
      <div className="text-sm text-muted-foreground mt-1">{label}</div>
    </div>
  );
}

function FeatureCard({ icon, title, description, gradient, iconColor }: { 
  icon: React.ReactNode; 
  title: string; 
  description: string;
  gradient: string;
  iconColor: string;
}) {
  return (
    <motion.div variants={fadeInUp}>
      <Card className="p-8 glass-card border-0 group hover:shadow-glass-lg transition-all duration-500 hover:-translate-y-1">
        <motion.div 
          whileHover={{ scale: 1.1, rotate: 5 }}
          className={`mb-6 p-4 rounded-2xl bg-gradient-to-br ${gradient} w-fit`}
        >
          <div className={iconColor}>{icon}</div>
        </motion.div>
        <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">{title}</h3>
        <p className="text-muted-foreground leading-relaxed">{description}</p>
      </Card>
    </motion.div>
  );
}
