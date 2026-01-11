import { Navigation } from "@/components/Navigation";
import { useBusinesses, useBusinessFilterOptions, useBusinessSuggestions, type BusinessFilters } from "@/hooks/use-business";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/StarRating";
import { Link, useLocation } from "wouter";
import { ShieldCheck, Search, Loader2, Filter, X } from "lucide-react";
import { SEO, BreadcrumbJsonLd } from "@/components/SEO";
import { Input } from "@/components/ui/input";
import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SearchableSelect } from "@/components/SearchableSelect";

const RATING_OPTIONS = [
  { value: "0", label: "Все оценки" },
  { value: "3", label: "3+ звезды" },
  { value: "4", label: "4+ звезды" },
  { value: "4.5", label: "4.5+ звезды" },
];

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export default function Businesses() {
  const [, navigate] = useLocation();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("");
  const [industry, setIndustry] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [minRating, setMinRating] = useState<string>("0");
  const [showFilters, setShowFilters] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const debouncedSearchInput = useDebounce(searchInput, 100);
  const { data: suggestions, isFetching: isFetchingSuggestions } = useBusinessSuggestions(debouncedSearchInput, showSuggestions);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      setSearch(searchInput);
      setShowSuggestions(false);
    }
    if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  }, [searchInput]);

  const handleSuggestionClick = (businessId: number) => {
    setShowSuggestions(false);
    navigate(`/businesses/${businessId}`);
  };

  const filters: BusinessFilters = useMemo(() => ({
    category: category || undefined,
    industry: industry || undefined,
    city: city || undefined,
    minRating: minRating !== "0" ? Number(minRating) : undefined,
    search: search || undefined,
  }), [category, industry, city, minRating, search]);

  const { data: businesses, isLoading } = useBusinesses(filters);
  const { data: filterOptions } = useBusinessFilterOptions();

  const hasActiveFilters = category || industry || city || minRating !== "0";

  const clearFilters = () => {
    setCategory("");
    setIndustry("");
    setCity("");
    setMinRating("0");
  };

  const seoTitle = city 
    ? `Компании ${city} — рейтинг и отзывы` 
    : category 
      ? `${category} — компании, рейтинг и отзывы` 
      : 'Все компании — рейтинг и отзывы';
  
  const seoDescription = city
    ? `Каталог проверенных компаний в городе ${city}. Читайте реальные отзывы клиентов, сравнивайте рейтинги и выбирайте лучшие компании.`
    : category
      ? `Лучшие компании в категории ${category}. Отзывы клиентов, рейтинги, контактная информация.`
      : 'Каталог проверенных компаний России. Читайте реальные отзывы клиентов, сравнивайте рейтинги и выбирайте надежные компании.';

  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title={seoTitle}
        description={seoDescription}
        canonicalUrl="/businesses"
        keywords={['каталог компаний', 'отзывы о компаниях', 'рейтинг компаний', city, category].filter(Boolean) as string[]}
      />
      <BreadcrumbJsonLd 
        items={[
          { name: 'Главная', url: '/' },
          { name: 'Компании', url: '/businesses' },
        ]}
      />
      <Navigation />
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
          <div>
            <h1 className="text-4xl font-display font-bold mb-2">Все компании</h1>
            <p className="text-muted-foreground">Найдите надежные компании по отзывам клиентов</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-80" ref={searchRef}>
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4 z-10" />
              <Input 
                placeholder="Поиск по названию..." 
                className="pl-10 h-12 rounded-xl"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={handleSearchKeyDown}
                data-testid="input-search"
              />
              {showSuggestions && searchInput.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-xl shadow-lg z-50 overflow-hidden">
                  {isFetchingSuggestions ? (
                    <div className="flex items-center justify-center p-4">
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    </div>
                  ) : suggestions && suggestions.length > 0 ? (
                    <div className="max-h-80 overflow-y-auto">
                      {suggestions.map((s) => (
                        <button
                          key={s.id}
                          className="w-full flex items-center gap-3 p-3 hover-elevate active-elevate-2 text-left"
                          onClick={() => handleSuggestionClick(s.id)}
                          data-testid={`suggestion-${s.id}`}
                        >
                          {s.logoUrl ? (
                            <img src={s.logoUrl} alt="" className="w-10 h-10 rounded-lg object-cover" />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-sm font-semibold">
                              {s.name.substring(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="font-medium truncate">{s.name}</div>
                            <div className="text-xs text-muted-foreground flex items-center gap-2">
                              <span>{s.category}</span>
                              {s.averageRating > 0 && (
                                <StarRating rating={s.averageRating} size="sm" showValue animated={false} />
                              )}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-muted-foreground text-sm">
                      Ничего не найдено
                    </div>
                  )}
                </div>
              )}
            </div>
            <Button 
              variant={showFilters ? "default" : "outline"} 
              size="lg"
              className="h-12 rounded-xl gap-2"
              onClick={() => setShowFilters(!showFilters)}
              data-testid="button-toggle-filters"
            >
              <Filter className="h-4 w-4" />
              <span className="hidden sm:inline">Фильтры</span>
              {hasActiveFilters && (
                <span className="bg-primary-foreground text-primary text-xs px-1.5 py-0.5 rounded-full">
                  {[category, industry, city, minRating !== "0"].filter(Boolean).length}
                </span>
              )}
            </Button>
          </div>
        </div>

        {showFilters && (
          <Card className="p-6 mb-8" data-testid="card-filters">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Фильтры</h3>
              {hasActiveFilters && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={clearFilters}
                  className="text-muted-foreground"
                  data-testid="button-clear-filters"
                >
                  <X className="h-4 w-4 mr-1" />
                  Сбросить
                </Button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Категория</Label>
                <SearchableSelect
                  value={category}
                  onValueChange={setCategory}
                  options={filterOptions?.categories || []}
                  placeholder="Все категории"
                  searchPlaceholder="Поиск категории..."
                  data-testid="select-category"
                />
              </div>

              <div className="space-y-2">
                <Label>Отрасль</Label>
                <SearchableSelect
                  value={industry}
                  onValueChange={setIndustry}
                  options={filterOptions?.industries || []}
                  placeholder="Все отрасли"
                  searchPlaceholder="Поиск отрасли..."
                  data-testid="select-industry"
                />
              </div>

              <div className="space-y-2">
                <Label>Город</Label>
                <SearchableSelect
                  value={city}
                  onValueChange={setCity}
                  options={filterOptions?.cities || []}
                  placeholder="Все города"
                  searchPlaceholder="Поиск города..."
                  data-testid="select-city"
                />
              </div>

              <div className="space-y-2">
                <Label>Минимальная оценка</Label>
                <Select value={minRating} onValueChange={setMinRating}>
                  <SelectTrigger data-testid="select-rating">
                    <SelectValue placeholder="Все оценки" />
                  </SelectTrigger>
                  <SelectContent>
                    {RATING_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        )}

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {businesses?.map((business) => (
              <Link key={business.id} href={`/businesses/${business.id}`}>
                <Card className={`group cursor-pointer hover:shadow-xl transition-all duration-300 overflow-hidden ${
                    business.subscriptionPlan === 'business' 
                      ? 'ring-2 ring-amber-500/50 border-amber-500/30 shadow-lg shadow-amber-500/10' 
                      : 'border-border/50'
                  }`} data-testid={`card-business-${business.id}`}>
                  <div className="h-40 relative flex items-center justify-center overflow-hidden">
                    {business.coverImageUrl ? (
                      <>
                        <img 
                          src={business.coverImageUrl} 
                          alt="" 
                          className="absolute inset-0 w-full h-full object-cover"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/30" />
                      </>
                    ) : (
                      <div className="absolute inset-0 bg-secondary/50" />
                    )}
                    <div className="relative z-10">
                      {business.logoUrl ? (
                        <img 
                          src={business.logoUrl} 
                          alt={business.name} 
                          className="w-20 h-20 rounded-2xl shadow-sm object-cover border-2 border-white/50"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-20 h-20 bg-white rounded-2xl shadow-sm flex items-center justify-center text-3xl font-bold text-primary">
                          {business.name?.substring(0, 2).toUpperCase() || "B"}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <h3 className="font-bold text-xl group-hover:text-primary transition-colors">{business.name}</h3>
                      <div className="flex items-center gap-2 shrink-0">
                        {business.subscriptionPlan === 'business' && (
                          <Badge className="text-xs bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0" data-testid={`badge-premium-${business.id}`}>
                            Премиум
                          </Badge>
                        )}
                        {business.verified && <ShieldCheck className="text-green-500 h-6 w-6 flex-shrink-0" />}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{business.description}</p>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1">
                        <StarRating rating={(business as any).averageRating || 0} size="sm" showValue animated={false} />
                        <span className="text-xs text-muted-foreground">({(business as any).reviewCount || 0})</span>
                      </div>
                      <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full font-medium">
                        {business.category}
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {!isLoading && businesses?.length === 0 && (
          <div className="text-center py-20 bg-secondary/10 rounded-2xl border border-dashed border-border">
            <p className="text-muted-foreground">Компании не найдены. Попробуйте другой запрос или измените фильтры.</p>
          </div>
        )}
      </div>
    </div>
  );
}
