import { DashboardLayout } from "./DashboardLayout";
import { useReviews, useCreateResponse, useModerateReview } from "@/hooks/use-reviews";
import { ReviewCard } from "@/components/ReviewCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription 
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { Search, Filter, Loader2 } from "lucide-react";
import { type InsertResponse } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";

const DEMO_BUSINESS_ID = 1;

export default function ReviewsManager() {
  const [statusFilter, setStatusFilter] = useState<"pending" | "published" | "flagged" | undefined>(undefined);
  const { data: reviews, isLoading } = useReviews({ businessId: DEMO_BUSINESS_ID, status: statusFilter });
  
  const [replyReviewId, setReplyReviewId] = useState<number | null>(null);

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Менеджер отзывов</h1>
          <p className="text-muted-foreground">Отслеживайте и отвечайте на отзывы клиентов</p>
        </div>
        <div className="flex gap-2">
           <Button variant={!statusFilter ? "default" : "outline"} onClick={() => setStatusFilter(undefined)}>Все</Button>
           <Button variant={statusFilter === "pending" ? "default" : "outline"} onClick={() => setStatusFilter("pending")}>Ожидающие</Button>
           <Button variant={statusFilter === "published" ? "default" : "outline"} onClick={() => setStatusFilter("published")}>Опубликованные</Button>
           <Button variant={statusFilter === "flagged" ? "default" : "outline"} onClick={() => setStatusFilter("flagged")}>Помеченные</Button>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border/50 shadow-sm mb-8 p-4 flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input placeholder="Поиск отзывов..." className="pl-10" />
        </div>
        <Button variant="outline" className="gap-2">
          <Filter size={16} /> Фильтр
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-4">
          {reviews?.map((review) => (
            <ReviewCard 
              key={review.id} 
              review={review} 
              isOwner={true}
              onReply={() => setReplyReviewId(review.id)}
              onFlag={() => { /* Implement flag logic */ }}
            />
          ))}
          {reviews?.length === 0 && (
            <div className="text-center py-20 text-muted-foreground">
              Отзывов, соответствующих вашим критериям, не найдено.
            </div>
          )}
        </div>
      )}

      <ReplyDialog 
        reviewId={replyReviewId} 
        open={!!replyReviewId} 
        onOpenChange={(open) => !open && setReplyReviewId(null)} 
      />
    </DashboardLayout>
  );
}

function ReplyDialog({ reviewId, open, onOpenChange }: { reviewId: number | null, open: boolean, onOpenChange: (open: boolean) => void }) {
  const createResponse = useCreateResponse();
  const { user } = useAuth();
  const [text, setText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewId || !user) return;

    const data: InsertResponse = {
      reviewId,
      authorId: user.id as unknown as number,
      text,
      isPublic: true,
    };

    createResponse.mutate(data, {
      onSuccess: () => {
        onOpenChange(false);
        setText("");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ответить на отзыв</DialogTitle>
          <DialogDescription>
            Ваш ответ будет публичным и виден в профиле вашего бизнеса.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <Textarea 
            placeholder="Напишите ваш ответ здесь..." 
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[150px]"
            required
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Отмена</Button>
            <Button type="submit" disabled={createResponse.isPending}>
              {createResponse.isPending ? "Публикация..." : "Опубликовать ответ"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
