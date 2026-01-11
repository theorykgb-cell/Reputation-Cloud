import { useParams, Link } from "wouter";
import { useBusiness, useBusinessAnalytics, useSimilarBusinesses, useBusinessRanking } from "@/hooks/use-business";
import { useReviews, useCreateReview } from "@/hooks/use-reviews";
import { Navigation } from "@/components/Navigation";
import { ReviewCard } from "@/components/ReviewCard";
import { StarRating, InteractiveStarRating } from "@/components/StarRating";
import { SEO, BusinessJsonLd, BreadcrumbJsonLd } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useRef } from "react";
import { MapPin, Globe, ShieldCheck, Loader2, Phone, Clock, Building2, Star, ExternalLink, Navigation2, MessageCircleQuestion, Trophy, Eye, EyeOff, Camera, X, ThumbsUp, ThumbsDown, FileText, Briefcase } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { type InsertReview, REVIEW_QUALITIES } from "@shared/schema";
import { useUpload } from "@/hooks/use-upload";
import { YandexMap } from "@/components/YandexMap";
import { TrustBadgeList, TrustScore, type BadgeType } from "@/components/TrustBadge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

function PlatformIcon({ slug }: { slug: string }) {
  const platformColors: Record<string, string> = {
    yandex: 'text-red-500',
    otzovik: 'text-green-600',
    '2gis': 'text-green-500',
    google: 'text-blue-500',
    flamp: 'text-orange-500',
    zoon: 'text-purple-600',
  };
  
  return (
    <div className={`w-5 h-5 rounded flex items-center justify-center text-xs font-bold ${platformColors[slug] || 'text-muted-foreground'}`}>
      {slug === 'yandex' ? 'Я' : 
       slug === 'otzovik' ? 'О' : 
       slug === '2gis' ? '2' : 
       slug === 'google' ? 'G' : 
       slug === 'flamp' ? 'F' : 
       slug === 'zoon' ? 'Z' : 
       slug.charAt(0).toUpperCase()}
    </div>
  );
}

export default function BusinessProfile() {
  const { id } = useParams<{ id: string }>();
  const businessId = parseInt(id);
  const { data: business, isLoading: loadingBusiness } = useBusiness(businessId);
  const { data: reviews, isLoading: loadingReviews } = useReviews({ businessId, status: "published" });
  const { data: analytics } = useBusinessAnalytics(businessId);
  const { data: similarBusinesses } = useSimilarBusinesses(businessId);
  const { data: ranking } = useBusinessRanking(businessId);
  const { user } = useAuth();
  const [showPhone, setShowPhone] = useState(false);
  
  const { data: badges } = useQuery<{ badgeType: BadgeType }[]>({
    queryKey: ['/api/businesses', businessId, 'badges'],
    queryFn: async () => {
      const res = await fetch(`/api/businesses/${businessId}/badges`);
      return res.json();
    },
  });
  
  const { data: trustScore } = useQuery<{ score: number; components: any }>({
    queryKey: ['/api/businesses', businessId, 'trust-score'],
    queryFn: async () => {
      const res = await fetch(`/api/businesses/${businessId}/trust-score`);
      return res.json();
    },
  });

  const { data: networkRating } = useQuery<{
    wikickRating: number | null;
    wikickReviewCount: number;
    sources: { platform: { id: number; name: string; slug: string; isSystemPlatform?: boolean }; rating: number | null; reviewCount: number | null; externalUrl: string | null; isSystem: boolean }[];
    weightedAverage: number | null;
    totalReviewCount: number;
    platformCount: number;
  }>({
    queryKey: ['/api/businesses', businessId, 'network-rating'],
    queryFn: async () => {
      const res = await fetch(`/api/businesses/${businessId}/network-rating`);
      return res.json();
    },
  });

  const { data: answeredQuestions } = useQuery<{ id: number; question: string; answer: string; createdAt: string; answeredAt: string }[]>({
    queryKey: ['/api/businesses', businessId, 'questions'],
    queryFn: async () => {
      const res = await fetch(`/api/businesses/${businessId}/questions`);
      return res.json();
    },
  });
  
  if (loadingBusiness || loadingReviews) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!business) return <div>Компания не найдена</div>;

  const seoDescription = business.description 
    ? `${business.name} — ${business.description.slice(0, 150)}${business.description.length > 150 ? '...' : ''}`
    : `${business.name} — отзывы, рейтинг, контакты. ${business.city ? `Находится в городе ${business.city}.` : ''} Читайте отзывы клиентов на Wikick.`;

  const reviewsForSchema = (reviews || []).slice(0, 10).map(r => ({
    id: r.id,
    rating: r.rating,
    content: r.text,
    authorName: r.authorName || r.author?.username || 'Пользователь',
    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : undefined,
  }));

  return (
    <div className="min-h-screen bg-secondary/20">
      <SEO 
        title={`${business.name} — отзывы и рейтинг`}
        description={seoDescription}
        canonicalUrl={`/business/${business.id}`}
        ogImage={business.logoUrl || undefined}
        ogType="business.business"
        keywords={[business.name, business.category || '', business.city || '', 'отзывы', 'рейтинг'].filter(Boolean)}
      />
      <BusinessJsonLd 
        business={business}
        rating={analytics?.averageRating}
        reviewCount={analytics?.totalReviews}
        reviews={reviewsForSchema}
      />
      <BreadcrumbJsonLd 
        items={[
          { name: 'Главная', url: '/' },
          { name: 'Компании', url: '/businesses' },
          { name: business.name, url: `/business/${business.id}` },
        ]}
      />
      <Navigation />
      
      {/* Header Banner */}
      <div className="h-64 bg-slate-900 relative overflow-hidden">
        {business.coverImageUrl ? (
          <>
            <img 
              src={business.coverImageUrl} 
              alt="Cover" 
              className="absolute inset-0 w-full h-full object-cover"
              loading="eager"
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
            {/* Ranking Badge */}
            {ranking && ranking.total > 1 && (
              <div className="mb-4">
                <Badge 
                  className="bg-gradient-to-r from-amber-400 to-yellow-500 text-black font-semibold px-4 py-1.5 text-sm"
                  data-testid="badge-ranking"
                >
                  <Trophy className="w-4 h-4 mr-2" />
                  {ranking.position} место из {ranking.total} в рубрике {ranking.category}
                  {ranking.city && ` (${ranking.city})`}
                </Badge>
              </div>
            )}

            <div className="bg-card rounded-2xl p-6 md:p-8 shadow-lg border border-border/50 mb-6">
              <div className="flex flex-col gap-6">
                {/* Business Header */}
                <div className="flex flex-col md:flex-row justify-between gap-6">
                  <div className="flex gap-4">
                    {business.logoUrl && (
                      <img 
                        src={business.logoUrl} 
                        alt={business.name} 
                        className="h-20 w-20 rounded-lg object-cover border border-border flex-shrink-0"
                        loading="eager"
                      />
                    )}
                    <div>
                      <h1 className="text-2xl md:text-4xl font-display font-bold mb-2 flex items-center gap-2">
                        {business.name}
                        {business.verified && <ShieldCheck className="text-blue-500" size={24} />}
                      </h1>
                      
                      <div className="flex flex-wrap items-center gap-3 mb-3">
                        <StarRating rating={analytics?.averageRating || 0} size="md" showValue />
                        <span className="text-muted-foreground text-sm">/ {analytics?.totalReviews || 0} отзывов</span>
                        {business.openingHours && (
                          <span className="text-sm text-muted-foreground flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {business.openingHours}
                          </span>
                        )}
                      </div>
                      
                      {badges && badges.length > 0 && (
                        <TrustBadgeList 
                          badges={badges.map(b => b.badgeType)} 
                          size="sm"
                          showLabels={true}
                          maxVisible={4}
                          className="mb-3"
                        />
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-start md:items-end gap-2">
                    <ClaimBusinessDialog businessId={businessId} businessName={business.name} ownerId={business.ownerId} />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2">
                  {business.phone && (
                    <Button 
                      variant="outline" 
                      size="default"
                      onClick={() => setShowPhone(!showPhone)}
                      className="gap-2"
                      data-testid="button-show-phone"
                    >
                      {showPhone ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      <Phone className="w-4 h-4" />
                      {showPhone ? business.phone : 'Показать телефон'}
                    </Button>
                  )}
                  
                  {business.latitude && business.longitude && (
                    <a 
                      href={`https://yandex.ru/maps/?pt=${business.longitude},${business.latitude}&z=17&l=map`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="outline" size="default" className="gap-2" data-testid="button-route">
                        <Navigation2 className="w-4 h-4" />
                        Маршрут
                      </Button>
                    </a>
                  )}
                  
                  <WriteReviewDialog businessId={businessId} />
                  
                  <AskQuestionDialog businessId={businessId} />
                </div>
              </div>
            </div>

            {/* Tabs Section */}
            <Tabs defaultValue="reviews" className="mb-8">
              <TabsList className="w-full flex flex-wrap h-auto gap-1 bg-transparent p-0 mb-6">
                <TabsTrigger value="info" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2" data-testid="tab-info">
                  Инфо
                </TabsTrigger>
                <TabsTrigger value="reviews" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2" data-testid="tab-reviews">
                  Отзывы <Badge variant="secondary" className="ml-1.5 text-xs">{analytics?.totalReviews || 0}</Badge>
                </TabsTrigger>
                <TabsTrigger value="qa" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2" data-testid="tab-qa">
                  Вопросы {answeredQuestions && answeredQuestions.length > 0 && <Badge variant="secondary" className="ml-1.5 text-xs">{answeredQuestions.length}</Badge>}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="info" className="mt-0">
                <Card className="p-6">
                  <h3 className="font-bold text-lg mb-4">Описание</h3>
                  <p className="text-muted-foreground mb-6">{business.description || 'Описание не указано'}</p>
                  
                  <h3 className="font-bold text-lg mb-4">Контакты</h3>
                  <div className="space-y-3 text-sm">
                    {business.phone && (
                      <div className="flex items-center gap-3">
                        <Phone className="w-4 h-4 text-primary" />
                        <span>{showPhone ? business.phone : business.phone.slice(0, -4) + '****'}</span>
                        <Button variant="ghost" size="sm" className="p-0 h-auto underline" onClick={() => setShowPhone(!showPhone)}>
                          — {showPhone ? 'скрыть' : 'показать'}
                        </Button>
                      </div>
                    )}
                    {business.address && (
                      <div className="flex items-start gap-3">
                        <MapPin className="w-4 h-4 text-primary mt-0.5" />
                        <div>
                          <span>{business.address}</span>
                          {business.city && <span className="text-muted-foreground"> ({business.city})</span>}
                        </div>
                      </div>
                    )}
                    {business.website && (
                      <div className="flex items-center gap-3">
                        <Globe className="w-4 h-4 text-primary" />
                        <a href={business.website} target="_blank" rel="noopener" className="text-primary hover:underline">
                          {business.website}
                        </a>
                      </div>
                    )}
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="mt-0">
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
              </TabsContent>

              <TabsContent value="qa" className="mt-0">
                <div className="space-y-4">
                  {answeredQuestions?.map((q) => (
                    <Card key={q.id} className="p-5" data-testid={`qa-card-${q.id}`}>
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <MessageCircleQuestion className="w-4 h-4 text-primary" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{q.question}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(q.createdAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </p>
                          </div>
                        </div>
                        {q.answer && (
                          <div className="ml-11 bg-secondary/50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <Building2 className="w-4 h-4 text-primary" />
                              <span className="text-sm font-medium text-primary">Ответ компании</span>
                            </div>
                            <p className="text-sm">{q.answer}</p>
                            {q.answeredAt && (
                              <p className="text-xs text-muted-foreground mt-2">
                                {new Date(q.answeredAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                  {(!answeredQuestions || answeredQuestions.length === 0) && (
                    <div className="text-center py-12 bg-card rounded-xl border border-dashed border-border">
                      <MessageCircleQuestion className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">Пока нет вопросов. Задайте первый вопрос!</p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="w-full md:w-80 space-y-6">
            <div className="bg-card p-6 rounded-xl shadow-sm border border-border/50 sticky top-24 space-y-6">
              {trustScore && trustScore.score > 0 && (
                <div className="pb-4 border-b border-border/50">
                  <h3 className="font-bold mb-3">Индекс доверия</h3>
                  <TrustScore score={trustScore.score} size="md" />
                </div>
              )}
              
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

              {networkRating && networkRating.sources.length > 0 && (
                <div className="border-t border-border/50 pt-4">
                  <h3 className="font-bold mb-4">Рейтинг в сети</h3>
                  
                  {networkRating.weightedAverage !== null && (
                    <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl p-4 mb-4" data-testid="network-average-rating">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-muted-foreground">Средний рейтинг</span>
                        <span className="text-xs text-muted-foreground">{networkRating.platformCount} площадок</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-3xl font-bold text-primary">{networkRating.weightedAverage.toFixed(1)}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-1">
                            {[1,2,3,4,5].map((star) => (
                              <Star 
                                key={star} 
                                className={`w-4 h-4 ${star <= Math.round(networkRating.weightedAverage!) ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground/30'}`} 
                              />
                            ))}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">{networkRating.totalReviewCount.toLocaleString('ru-RU')} отзывов всего</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-3">
                    {networkRating.sources.filter(s => s.rating !== null || s.reviewCount).map((src, idx) => (
                      <div key={src.platform.id || idx} className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <PlatformIcon slug={src.platform.slug} />
                          <span className="text-sm truncate">{src.platform.name}</span>
                          {src.isSystem && (
                            <span className="text-[10px] px-1.5 py-0.5 bg-primary/10 text-primary rounded">авто</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {src.rating !== null && (
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                              <span className="font-medium text-sm">{src.rating.toFixed(1)}</span>
                            </div>
                          )}
                          {src.reviewCount !== null && (
                            <span className="text-xs text-muted-foreground">({src.reviewCount})</span>
                          )}
                          {src.externalUrl && (
                            <a href={src.externalUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80" data-testid={`link-external-${src.platform.slug}`}>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {business.latitude && business.longitude && (
                <div>
                  <h3 className="font-bold mb-3">Местоположение</h3>
                  <div className="h-40 rounded-lg overflow-hidden border">
                    <YandexMap
                      center={[business.latitude, business.longitude]}
                      zoom={15}
                      className="h-full w-full"
                      showControls={false}
                      markers={[{ id: business.id, latitude: business.latitude, longitude: business.longitude }]}
                    />
                  </div>
                  <Link href={`/map?business=${business.id}`}>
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
                                <StarRating rating={similar.averageRating || 0} size="sm" showValue animated={false} />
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
  const { user } = useAuth();
  const { toast } = useToast();
  const createReview = useCreateReview();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadFile, isUploading } = useUpload();
  
  // Pre-fill with user's name if logged in
  const [authorName, setAuthorName] = useState(user?.firstName || "");
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [positiveQualities, setPositiveQualities] = useState<string[]>([]);
  const [negativeQualities, setNegativeQualities] = useState<string[]>([]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    if (photos.length >= 5) {
      toast({ title: "Максимум фото", description: "Можно прикрепить не более 5 фото", variant: "destructive" });
      return;
    }
    
    setUploadingPhoto(true);
    try {
      for (const file of Array.from(files)) {
        if (photos.length >= 5) break;
        const result = await uploadFile(file);
        if (result) {
          setPhotos(prev => [...prev, result.objectPath]);
        }
      }
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const toggleQuality = (qualityId: string, type: 'positive' | 'negative') => {
    if (type === 'positive') {
      setPositiveQualities(prev => 
        prev.includes(qualityId) 
          ? prev.filter(q => q !== qualityId)
          : [...prev, qualityId]
      );
    } else {
      setNegativeQualities(prev => 
        prev.includes(qualityId) 
          ? prev.filter(q => q !== qualityId)
          : [...prev, qualityId]
      );
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (authorName.trim().length < 2) {
      toast({ title: "Укажите имя", description: "Пожалуйста, введите ваше имя (минимум 2 символа)", variant: "destructive" });
      return;
    }
    
    const formData = new FormData(e.currentTarget);
    
    const qualities = [
      ...positiveQualities.map(id => ({ type: 'positive' as const, id })),
      ...negativeQualities.map(id => ({ type: 'negative' as const, id })),
    ];
    
    const data: any = {
      businessId,
      authorId: user?.id || null,
      rating,
      text: formData.get("text") as string,
      category: "service",
      proofUrl: formData.get("proofUrl") as string || undefined,
      authorName: authorName.trim(),
      photoUrls: photos.length > 0 ? JSON.stringify(photos) : undefined,
      mediaType: photos.length > 0 ? "photo" : "text",
      qualities: qualities.length > 0 ? JSON.stringify(qualities) : undefined,
    };

    createReview.mutate(data, {
      onSuccess: () => {
        setOpen(false);
        setAuthorName(user?.firstName || "");
        setRating(0);
        setPhotos([]);
        setPositiveQualities([]);
        setNegativeQualities([]);
      },
    });
  };

  const resetForm = () => {
    setAuthorName(user?.firstName || "");
    setRating(0);
    setPhotos([]);
    setPositiveQualities([]);
    setNegativeQualities([]);
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { setOpen(isOpen); if (!isOpen) resetForm(); }}>
      <DialogTrigger asChild>
        <Button size="default" className="gap-2">
          Написать отзыв
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Поделитесь вашим опытом</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-4">
          <div className="space-y-2">
            <Label htmlFor="authorName">Ваше имя *</Label>
            <Input 
              id="authorName" 
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Как вас зовут?" 
              required 
              minLength={2}
              data-testid="input-author-name"
            />
          </div>
          
          <div className="space-y-2">
            <Label>Рейтинг</Label>
            <InteractiveStarRating rating={rating} onChange={setRating} size="xl" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="text">Ваш отзыв</Label>
            <Textarea 
              id="text" 
              name="text" 
              placeholder="Расскажите нам о вашем опыте..." 
              required 
              className="min-h-[100px]"
            />
          </div>

          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <ThumbsUp className="w-4 h-4 text-green-500" />
              Что понравилось?
            </Label>
            <div className="flex flex-wrap gap-2">
              {REVIEW_QUALITIES.positive.map(quality => (
                <Badge
                  key={quality.id}
                  variant={positiveQualities.includes(quality.id) ? "default" : "outline"}
                  className={`cursor-pointer transition-colors ${positiveQualities.includes(quality.id) ? 'bg-green-500 hover:bg-green-600' : 'hover:bg-green-100 dark:hover:bg-green-900/30'}`}
                  onClick={() => toggleQuality(quality.id, 'positive')}
                  data-testid={`quality-positive-${quality.id}`}
                >
                  {quality.text}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <ThumbsDown className="w-4 h-4 text-red-500" />
              Что не понравилось?
            </Label>
            <div className="flex flex-wrap gap-2">
              {REVIEW_QUALITIES.negative.map(quality => (
                <Badge
                  key={quality.id}
                  variant={negativeQualities.includes(quality.id) ? "default" : "outline"}
                  className={`cursor-pointer transition-colors ${negativeQualities.includes(quality.id) ? 'bg-red-500 hover:bg-red-600' : 'hover:bg-red-100 dark:hover:bg-red-900/30'}`}
                  onClick={() => toggleQuality(quality.id, 'negative')}
                  data-testid={`quality-negative-${quality.id}`}
                >
                  {quality.text}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Camera className="w-4 h-4" />
              Фото (до 5 шт.)
            </Label>
            
            {photos.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {photos.map((url, index) => (
                  <div key={index} className="relative group">
                    <img 
                      src={url} 
                      alt={`Фото ${index + 1}`} 
                      className="w-20 h-20 object-cover rounded-lg border"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      data-testid={`remove-photo-${index}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {photos.length < 5 && (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                  id="photo-upload"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingPhoto}
                  data-testid="button-add-photo"
                >
                  {uploadingPhoto ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Загрузка...
                    </>
                  ) : (
                    <>
                      <Camera className="w-4 h-4 mr-2" />
                      Добавить фото
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="proofUrl">Подтверждение покупки (необязательно)</Label>
            <Input id="proofUrl" name="proofUrl" placeholder="https://..." />
            <p className="text-xs text-muted-foreground">Ссылка на изображение или чек для получения значка «Подтверждено».</p>
          </div>

          <Button type="submit" className="w-full" disabled={createReview.isPending || rating === 0 || authorName.trim().length < 2 || uploadingPhoto}>
            {createReview.isPending ? "Отправка..." : "Отправить отзыв"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AskQuestionDialog({ businessId }: { businessId: number }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const askQuestion = useMutation({
    mutationFn: async (questionText: string) => {
      const res = await fetch(`/api/businesses/${businessId}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: questionText }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Ошибка при отправке вопроса");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Вопрос отправлен", description: "Ваш вопрос отправлен на модерацию" });
      setQuestion("");
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/businesses', businessId, 'questions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/questions'] });
    },
    onError: (error: Error) => {
      toast({ title: "Ошибка", description: error.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ title: "Требуется вход", description: "Пожалуйста, войдите, чтобы задать вопрос", variant: "destructive" });
      return;
    }
    if (question.trim().length < 10) {
      toast({ title: "Слишком короткий вопрос", description: "Вопрос должен содержать минимум 10 символов", variant: "destructive" });
      return;
    }
    askQuestion.mutate(question.trim());
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="default" className="gap-2" data-testid="button-ask-question">
          <MessageCircleQuestion className="w-4 h-4" />
          Задать вопрос
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Задайте вопрос компании</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="question">Ваш вопрос</Label>
            <Textarea 
              id="question" 
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Напишите ваш вопрос..." 
              required 
              className="min-h-[120px]"
            />
            <p className="text-xs text-muted-foreground">Минимум 10 символов. Вопрос будет опубликован после модерации.</p>
          </div>

          <Button type="submit" className="w-full" disabled={askQuestion.isPending || question.trim().length < 10}>
            {askQuestion.isPending ? "Отправка..." : "Отправить вопрос"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ClaimBusinessDialog({ businessId, businessName, ownerId }: { businessId: number; businessName: string; ownerId: string }) {
  const [open, setOpen] = useState(false);
  const [inn, setInn] = useState("");
  const [ogrn, setOgrn] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [position, setPosition] = useState("");
  const [message, setMessage] = useState("");
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: existingClaim, isLoading: checkingClaim } = useQuery<{ hasClaim: boolean; claim?: { status: string } }>({
    queryKey: ['/api/claims/check', businessId],
    queryFn: async () => {
      const res = await fetch(`/api/claims/check/${businessId}`);
      return res.json();
    },
    enabled: !!user,
  });

  const isOwner = user && ownerId === user.id;

  const submitClaim = useMutation({
    mutationFn: async (data: { businessId: number; inn?: string; ogrn?: string; contactEmail?: string; contactPhone?: string; position?: string; message?: string }) => {
      const res = await fetch('/api/claims', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Ошибка при отправке заявки");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Заявка отправлена", description: "Ваша заявка на владение компанией отправлена на рассмотрение" });
      setOpen(false);
      setInn("");
      setOgrn("");
      setContactEmail("");
      setContactPhone("");
      setPosition("");
      setMessage("");
      queryClient.invalidateQueries({ queryKey: ['/api/claims/check', businessId] });
    },
    onError: (error: Error) => {
      toast({ title: "Ошибка", description: error.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ title: "Требуется вход", description: "Пожалуйста, войдите в аккаунт", variant: "destructive" });
      return;
    }
    
    submitClaim.mutate({
      businessId,
      inn: inn || undefined,
      ogrn: ogrn || undefined,
      contactEmail: contactEmail || undefined,
      contactPhone: contactPhone || undefined,
      position: position || undefined,
      message: message || undefined,
    });
  };

  if (isOwner) {
    return (
      <Link href="/dashboard">
        <Button variant="default" size="sm" className="gap-2" data-testid="button-manage-business">
          <Briefcase className="w-4 h-4" />
          Управление
        </Button>
      </Link>
    );
  }

  if (existingClaim?.hasClaim) {
    const statusText = {
      pending: "На рассмотрении",
      approved: "Одобрена",
      rejected: "Отклонена",
    }[existingClaim.claim?.status || "pending"];
    
    return (
      <Badge variant={existingClaim.claim?.status === "approved" ? "default" : existingClaim.claim?.status === "rejected" ? "destructive" : "secondary"}>
        Заявка: {statusText}
      </Badge>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-primary p-0 h-auto underline" data-testid="button-claim-business">
          Это моя компания
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Заявка на владение компанией
          </DialogTitle>
        </DialogHeader>
        
        {!user ? (
          <div className="py-6 text-center">
            <p className="text-muted-foreground mb-4">Для подачи заявки необходимо войти в аккаунт</p>
            <a href="/api/auth/login">
              <Button>Войти</Button>
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="bg-muted/50 p-3 rounded-lg">
              <p className="text-sm font-medium">{businessName}</p>
              <p className="text-xs text-muted-foreground">После одобрения заявки вы получите доступ к управлению этой компанией</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="inn">ИНН (10 или 12 цифр)</Label>
                <Input 
                  id="inn" 
                  value={inn}
                  onChange={(e) => setInn(e.target.value.replace(/\D/g, '').slice(0, 12))}
                  placeholder="1234567890"
                  data-testid="input-claim-inn"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ogrn">ОГРН (13 или 15 цифр)</Label>
                <Input 
                  id="ogrn" 
                  value={ogrn}
                  onChange={(e) => setOgrn(e.target.value.replace(/\D/g, '').slice(0, 15))}
                  placeholder="1234567890123"
                  data-testid="input-claim-ogrn"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="position">Ваша должность</Label>
              <Input 
                id="position" 
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Генеральный директор"
                data-testid="input-claim-position"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contactEmail">Email для связи</Label>
                <Input 
                  id="contactEmail" 
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="email@company.ru"
                  data-testid="input-claim-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactPhone">Телефон для связи</Label>
                <Input 
                  id="contactPhone" 
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+7 (999) 123-45-67"
                  data-testid="input-claim-phone"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Дополнительная информация</Label>
              <Textarea 
                id="message" 
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Любая информация, которая поможет подтвердить ваше право на управление компанией..."
                className="min-h-[80px]"
                data-testid="input-claim-message"
              />
            </div>

            <p className="text-xs text-muted-foreground">
              После отправки заявки наши специалисты свяжутся с вами для верификации. Обычно это занимает 1-3 рабочих дня.
            </p>

            <Button type="submit" className="w-full" disabled={submitClaim.isPending}>
              {submitClaim.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Отправка...
                </>
              ) : (
                "Отправить заявку"
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
