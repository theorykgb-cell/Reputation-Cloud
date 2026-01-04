import { useParams, Link } from "wouter";
import { useBusiness, useBusinessAnalytics, useSimilarBusinesses } from "@/hooks/use-business";
import { useReviews, useCreateReview } from "@/hooks/use-reviews";
import { Navigation } from "@/components/Navigation";
import { ReviewCard } from "@/components/ReviewCard";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useState } from "react";
import { Star, MapPin, Globe, ShieldCheck, Loader2, Phone, Clock, Building2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { type InsertReview } from "@shared/schema";
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';

const markerIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export default function BusinessProfile() {
  const { id } = useParams<{ id: string }>();
  const businessId = parseInt(id);
  const { data: business, isLoading: loadingBusiness } = useBusiness(businessId);
  const { data: reviews, isLoading: loadingReviews } = useReviews({ businessId, status: "published" });
  const { data: analytics } = useBusinessAnalytics(businessId);
  const { data: similarBusinesses } = useSimilarBusinesses(businessId);
  const { user } = useAuth();
  
  if (loadingBusiness || loadingReviews) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!business) return <div>Компания не найдена</div>;

  return (
    <div className="min-h-screen bg-secondary/20">
      <Navigation />
      
      {/* Header Banner */}
      <div className="h-64 bg-slate-900 relative overflow-hidden">
        {business.coverImageUrl ? (
          <>
            <img 
              src={business.coverImageUrl} 
              alt="Cover" 
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-accent/80 opacity-90" />
        )}
      </div>

      <div className="container mx-auto px-4 -mt-20 relative z-10 pb-20">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          
          {/* Main Content */}
          <div className="flex-1 w-full">
            <div className="bg-card rounded-2xl p-8 shadow-lg border border-border/50 mb-8">
              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="flex gap-4">
                  {business.logoUrl && (
                    <img 
                      src={business.logoUrl} 
                      alt={business.name} 
                      className="h-20 w-20 rounded-lg object-cover border border-border flex-shrink-0"
                    />
                  )}
                  <div>
                    <h1 className="text-4xl font-display font-bold mb-2 flex items-center gap-2">
                      {business.name}
                      {business.verified && <ShieldCheck className="text-blue-500" size={24} />}
                    </h1>
                    <p className="text-lg text-muted-foreground mb-4 max-w-2xl">{business.description}</p>
                    
                    <div className="flex flex-wrap gap-6 text-sm">
                      {business.address && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin size={16} /> {business.address}
                        </div>
                      )}
                      {business.website && (
                        <div className="flex items-center gap-2 text-primary hover:underline cursor-pointer">
                          <Globe size={16} /> <a href={business.website} target="_blank" rel="noopener">{business.website}</a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-3">
                  <div className="flex items-center gap-2">
                    <Star className="h-8 w-8 fill-yellow-400 text-yellow-400" />
                    <span className="text-4xl font-bold">{analytics?.averageRating?.toFixed(1) || "0.0"}</span>
                  </div>
                  <span className="text-muted-foreground">На основе {analytics?.totalReviews || 0} отзывов</span>
                  
                  <WriteReviewDialog businessId={businessId} />
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-display font-bold mb-6">Отзывы клиентов</h2>
            <div className="space-y-6">
              {reviews?.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
              {reviews?.length === 0 && (
                <div className="text-center py-12 bg-card rounded-xl border border-dashed border-border">
                  <p className="text-muted-foreground">Пока нет отзывов. Станьте первым, кто поделится своим опытом!</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-full md:w-80 space-y-6">
            <div className="bg-card p-6 rounded-xl shadow-sm border border-border/50 sticky top-24 space-y-6">
              <div>
                <h3 className="font-bold mb-4">О компании</h3>
                <div className="space-y-3 text-sm text-muted-foreground">
                  {business.phone && (
                    <div className="flex items-center gap-2">
                      <Phone size={16} className="text-primary" />
                      <span>{business.phone}</span>
                    </div>
                  )}
                  {business.openingHours && (
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-primary" />
                      <span>{business.openingHours}</span>
                    </div>
                  )}
                  <p>Участник с 2023 года</p>
                </div>
              </div>

              {business.latitude && business.longitude && (
                <div>
                  <h3 className="font-bold mb-3">Местоположение</h3>
                  <div className="h-40 rounded-lg overflow-hidden border">
                    <MapContainer
                      center={[business.latitude, business.longitude]}
                      zoom={15}
                      className="h-full w-full"
                      scrollWheelZoom={false}
                      dragging={false}
                      zoomControl={false}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <Marker position={[business.latitude, business.longitude]} icon={markerIcon} />
                    </MapContainer>
                  </div>
                  <Link href="/map">
                    <Button variant="outline" size="sm" className="w-full mt-2" data-testid="button-view-on-map">
                      <MapPin className="w-4 h-4 mr-2" />
                      Посмотреть на карте
                    </Button>
                  </Link>
                </div>
              )}

              {similarBusinesses && similarBusinesses.length > 0 && (
                <div>
                  <h3 className="font-bold mb-3">Похожие компании</h3>
                  <div className="space-y-3">
                    {similarBusinesses.map(similar => (
                      <Link key={similar.id} href={`/businesses/${similar.id}`}>
                        <Card className="p-3 hover-elevate cursor-pointer">
                          <div className="flex items-center gap-3">
                            {similar.logoUrl ? (
                              <img src={similar.logoUrl} alt="" className="w-10 h-10 rounded-lg object-cover" />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                                <Building2 className="w-5 h-5 text-muted-foreground" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">{similar.name}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <div className="flex items-center gap-1 text-amber-500">
                                  <Star className="w-3 h-3 fill-current" />
                                  <span className="text-xs font-medium">{similar.averageRating?.toFixed(1) || '0.0'}</span>
                                </div>
                                <span className="text-xs text-muted-foreground">{similar.reviewCount} отз.</span>
                              </div>
                            </div>
                          </div>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function WriteReviewDialog({ businessId }: { businessId: number }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const { user } = useAuth();
  const { toast } = useToast();
  const createReview = useCreateReview();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) {
      toast({ title: "Требуется вход", description: "Пожалуйста, войдите, чтобы написать отзыв", variant: "destructive" });
      return;
    }
    
    const formData = new FormData(e.currentTarget);
    const data: InsertReview = {
      businessId,
      authorId: user.id,
      rating,
      text: formData.get("text") as string,
      category: "service", // Hardcoded for simplicity
      proofUrl: formData.get("proofUrl") as string || undefined,
    };

    createReview.mutate(data, {
      onSuccess: () => setOpen(false),
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
          Написать отзыв
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Поделитесь вашим опытом</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label>Рейтинг</Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="focus:outline-none transition-transform hover:scale-110"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                >
                  <Star 
                    size={32} 
                    className={star <= (hoverRating || rating) ? "fill-yellow-400 text-yellow-400" : "text-muted"} 
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="text">Ваш отзыв</Label>
            <Textarea 
              id="text" 
              name="text" 
              placeholder="Расскажите нам о вашем опыте..." 
              required 
              className="min-h-[120px]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="proofUrl">Подтверждение покупки (необязательно)</Label>
            <Input id="proofUrl" name="proofUrl" placeholder="https://..." />
            <p className="text-xs text-muted-foreground">Ссылка на изображение или чек для получения значка «Подтверждено».</p>
          </div>

          <Button type="submit" className="w-full" disabled={createReview.isPending || rating === 0}>
            {createReview.isPending ? "Отправка..." : "Отправить отзыв"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
