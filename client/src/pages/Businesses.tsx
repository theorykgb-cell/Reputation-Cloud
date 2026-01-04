import { Navigation } from "@/components/Navigation";
import { useBusinesses, useBusinessFilterOptions, type BusinessFilters } from "@/hooks/use-business";
import { Card } from "@/components/ui/card";
import { Link } from "wouter";
import { Star, ShieldCheck, Search, Loader2, Filter, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const RATING_OPTIONS = [
  { value: "0", label: "Все оценки" },
  { value: "3", label: "3+ звезды" },
  { value: "4", label: "4+ звезды" },
  { value: "4.5", label: "4.5+ звезды" },
];

export default function Businesses() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("");
  const [industry, setIndustry] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [minRating, setMinRating] = useState<string>("0");
  const [showFilters, setShowFilters] = useState(false);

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

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
          <div>
            <h1 className="text-4xl font-display font-bold mb-2">Все компании</h1>
            <p className="text-muted-foreground">Найдите надежные компании по отзывам клиентов</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input 
                placeholder="Поиск по названию..." 
                className="pl-10 h-12 rounded-xl"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-testid="input-search"
              />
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
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="Все категории" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Все категории</SelectItem>
                    {filterOptions?.categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Отрасль</Label>
                <Select value={industry} onValueChange={setIndustry}>
                  <SelectTrigger data-testid="select-industry">
                    <SelectValue placeholder="Все отрасли" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Все отрасли</SelectItem>
                    {filterOptions?.industries.map((ind) => (
                      <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Город</Label>
                <Select value={city} onValueChange={setCity}>
                  <SelectTrigger data-testid="select-city">
                    <SelectValue placeholder="Все города" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Все города</SelectItem>
                    {filterOptions?.cities.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 border-border/50 overflow-hidden" data-testid={`card-business-${business.id}`}>
                  <div className="h-40 relative flex items-center justify-center overflow-hidden">
                    {business.coverImageUrl ? (
                      <>
                        <img 
                          src={business.coverImageUrl} 
                          alt="" 
                          className="absolute inset-0 w-full h-full object-cover"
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
                      {business.verified && <ShieldCheck className="text-green-500 h-6 w-6 flex-shrink-0" />}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{business.description}</p>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 font-medium">
                        <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                        <span>{(business as any).averageRating?.toFixed(1) || "0.0"}</span>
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
