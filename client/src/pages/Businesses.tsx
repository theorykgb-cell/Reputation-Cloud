import { Navigation } from "@/components/Navigation";
import { useBusinesses } from "@/hooks/use-business";
import { Card } from "@/components/ui/card";
import { Link } from "wouter";
import { Star, ShieldCheck, Search, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function Businesses() {
  const [search, setSearch] = useState("");
  const { data: businesses, isLoading } = useBusinesses();

  const filtered = businesses?.filter(b => 
    b.name.toLowerCase().includes(search.toLowerCase()) || 
    b.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-display font-bold mb-2">Все компании</h1>
            <p className="text-muted-foreground">Найдите надежные компании по отзывам клиентов</p>
          </div>
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input 
              placeholder="Поиск по названию или категории..." 
              className="pl-10 h-12 rounded-xl"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered?.map((business) => (
              <Link key={business.id} href={`/businesses/${business.id}`}>
                <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 border-border/50 overflow-hidden">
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
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-xl group-hover:text-primary transition-colors">{business.name}</h3>
                      {business.verified && <ShieldCheck className="text-green-500 h-6 w-6" />}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{business.description}</p>
                    <div className="flex items-center justify-between">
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

        {!isLoading && filtered?.length === 0 && (
          <div className="text-center py-20 bg-secondary/10 rounded-2xl border border-dashed border-border">
            <p className="text-muted-foreground">Компании не найдены. Попробуйте другой запрос.</p>
          </div>
        )}
      </div>
    </div>
  );
}
