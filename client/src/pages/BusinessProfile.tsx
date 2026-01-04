import { useParams } from "wouter";
import { useBusiness } from "@/hooks/use-business";
import { useReviews, useCreateReview } from "@/hooks/use-reviews";
import { Navigation } from "@/components/Navigation";
import { ReviewCard } from "@/components/ReviewCard";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Star, MapPin, Globe, ShieldCheck, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { type InsertReview } from "@shared/schema";

export default function BusinessProfile() {
  const { id } = useParams<{ id: string }>();
  const businessId = parseInt(id);
  const { data: business, isLoading: loadingBusiness } = useBusiness(businessId);
  const { data: reviews, isLoading: loadingReviews } = useReviews({ businessId, status: "published" });
  const { user } = useAuth();
  
  if (loadingBusiness || loadingReviews) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!business) return <div>Business not found</div>;

  return (
    <div className="min-h-screen bg-secondary/20">
      <Navigation />
      
      {/* Header Banner */}
      <div className="h-64 bg-slate-900 relative overflow-hidden">
         {/* Using a solid color as fallback/base for professional look instead of random stock image */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-accent/80 opacity-90" />
      </div>

      <div className="container mx-auto px-4 -mt-20 relative z-10 pb-20">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          
          {/* Main Content */}
          <div className="flex-1 w-full">
            <div className="bg-card rounded-2xl p-8 shadow-lg border border-border/50 mb-8">
              <div className="flex flex-col md:flex-row justify-between gap-6">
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

                <div className="flex flex-col items-end gap-3">
                  <div className="flex items-center gap-2">
                    <Star className="h-8 w-8 fill-yellow-400 text-yellow-400" />
                    <span className="text-4xl font-bold">4.8</span>
                  </div>
                  <span className="text-muted-foreground">Based on {reviews?.length || 0} reviews</span>
                  
                  <WriteReviewDialog businessId={businessId} />
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-display font-bold mb-6">Customer Reviews</h2>
            <div className="space-y-6">
              {reviews?.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
              {reviews?.length === 0 && (
                <div className="text-center py-12 bg-card rounded-xl border border-dashed border-border">
                  <p className="text-muted-foreground">No reviews yet. Be the first to share your experience!</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-full md:w-80 space-y-6">
            <div className="bg-card p-6 rounded-xl shadow-sm border border-border/50 sticky top-24">
              <h3 className="font-bold mb-4">About the Company</h3>
              <div className="space-y-4 text-sm text-muted-foreground">
                <p>Member since 2023</p>
                <p>Typically replies within 24 hours</p>
                <hr className="border-border" />
                <p className="text-xs">
                  This business has claimed their profile and is actively managing their reputation on our platform.
                </p>
              </div>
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
      toast({ title: "Sign in required", description: "Please sign in to write a review", variant: "destructive" });
      return;
    }
    
    const formData = new FormData(e.currentTarget);
    const data: InsertReview = {
      businessId,
      authorId: user.id as unknown as number, // Using mock user ID type compatibility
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
          Write a Review
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Share your experience</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label>Rating</Label>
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
            <Label htmlFor="text">Your Review</Label>
            <Textarea 
              id="text" 
              name="text" 
              placeholder="Tell us about your experience..." 
              required 
              className="min-h-[120px]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="proofUrl">Proof of Purchase (Optional)</Label>
            <Input id="proofUrl" name="proofUrl" placeholder="https://..." />
            <p className="text-xs text-muted-foreground">Link to an image or receipt to get the Verified Badge.</p>
          </div>

          <Button type="submit" className="w-full" disabled={createReview.isPending || rating === 0}>
            {createReview.isPending ? "Submitting..." : "Submit Review"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
