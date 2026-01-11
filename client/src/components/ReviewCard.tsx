import { type Review, type Response, REVIEW_QUALITIES } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/StarRating";
import { MessageCircle, Flag, CheckCircle2, MoreVertical, Check, X, Clock, ThumbsUp, ThumbsDown, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { motion } from "framer-motion";
import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ReviewCardProps {
  review: Review & { author?: { username: string } | null, responses: Response[] };
  onReply?: () => void;
  onFlag?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  isOwner?: boolean;
}

export function ReviewCard({ review, onReply, onFlag, onApprove, onReject, isOwner }: ReviewCardProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  
  const statusBadge = () => {
    if (review.status === "pending") {
      return <Badge variant="outline" className="text-yellow-600 border-yellow-300 bg-yellow-50"><Clock size={12} className="mr-1" /> На модерации</Badge>;
    }
    if (review.status === "flagged") {
      return <Badge variant="destructive"><Flag size={12} className="mr-1" /> Помечен</Badge>;
    }
    return null;
  };
  
  const photos: string[] = review.photoUrls ? JSON.parse(review.photoUrls) : [];
  const qualities: { type: 'positive' | 'negative', id: string }[] = review.qualities ? JSON.parse(review.qualities) : [];
  
  const getQualityText = (id: string, type: 'positive' | 'negative') => {
    const qualityList = type === 'positive' ? REVIEW_QUALITIES.positive : REVIEW_QUALITIES.negative;
    return qualityList.find(q => q.id === id)?.text || id;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="p-6 hover:shadow-lg transition-shadow duration-300 border-border/50">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-start gap-4">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center text-primary font-bold">
              {(review.author?.username || review.authorName || "А")?.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h4 className="font-semibold text-foreground">{review.author?.username || review.authorName || "Аноним"}</h4>
                {review.proofUrl && (
                  <Badge variant="secondary" className="text-[10px] px-1.5 h-5 gap-1 text-green-700 bg-green-50 hover:bg-green-100">
                    <CheckCircle2 size={10} /> Покупка подтверждена
                  </Badge>
                )}
                {isOwner && statusBadge()}
              </div>
              <div className="flex items-center gap-2">
                <StarRating rating={review.rating} size="sm" animated={false} />
                <span className="text-xs text-muted-foreground">
                  {format(new Date(review.createdAt!), "d MMM yyyy", { locale: ru })}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className={`px-2 py-1 rounded text-xs font-medium ${
              review.sentimentLabel === 'positive' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
              review.sentimentLabel === 'negative' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
              'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
            }`}>
              {review.sentimentLabel === 'positive' ? 'Позитивный' : 
               review.sentimentLabel === 'negative' ? 'Негативный' : 'Нейтральный'}
            </div>
            
            {isOwner && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical size={16} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={onFlag} className="text-destructive focus:text-destructive">
                    <Flag className="mr-2 h-4 w-4" /> Пометить как неуместный
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        <p className="text-foreground/90 leading-relaxed mb-4">
          {review.text}
        </p>

        {qualities.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {qualities.filter(q => q.type === 'positive').map((quality, idx) => (
              <Badge 
                key={`pos-${idx}`}
                variant="outline" 
                className="text-xs bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800"
              >
                <ThumbsUp size={10} className="mr-1" />
                {getQualityText(quality.id, 'positive')}
              </Badge>
            ))}
            {qualities.filter(q => q.type === 'negative').map((quality, idx) => (
              <Badge 
                key={`neg-${idx}`}
                variant="outline" 
                className="text-xs bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800"
              >
                <ThumbsDown size={10} className="mr-1" />
                {getQualityText(quality.id, 'negative')}
              </Badge>
            ))}
          </div>
        )}

        {photos.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {photos.map((photo, idx) => (
              <img 
                key={idx}
                src={photo}
                alt={`Фото ${idx + 1}`}
                className="w-20 h-20 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity border"
                onClick={() => setSelectedPhoto(photo)}
              />
            ))}
          </div>
        )}

        {review.category && (
          <Badge variant="outline" className="mb-4 text-xs font-normal text-muted-foreground">
            Категория: {review.category}
          </Badge>
        )}
        
        <Dialog open={!!selectedPhoto} onOpenChange={() => setSelectedPhoto(null)}>
          <DialogContent className="max-w-4xl p-2">
            {selectedPhoto && (
              <img src={selectedPhoto} alt="Фото отзыва" className="w-full h-auto rounded-lg" />
            )}
          </DialogContent>
        </Dialog>

        {review.responses.length > 0 && (
          <div className="bg-muted/30 rounded-lg p-4 mt-4 border border-border/50">
            <div className="flex items-center gap-2 mb-2 text-sm font-semibold text-primary">
              <Building2 size={16} />
              Ответ от компании
            </div>
            <p className="text-sm text-muted-foreground">
              {review.responses[0].text}
            </p>
          </div>
        )}

        {isOwner && (
          <div className="mt-4 pt-4 border-t border-border flex justify-between items-center flex-wrap gap-2">
            {review.status === "pending" && (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={onApprove} className="gap-1 text-green-600 hover:text-green-700 hover:bg-green-50">
                  <Check size={14} /> Одобрить
                </Button>
                <Button size="sm" variant="outline" onClick={onReject} className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50">
                  <X size={14} /> Отклонить
                </Button>
              </div>
            )}
            {review.status !== "pending" && <div />}
            
            {review.responses.length === 0 && (
              <Button size="sm" onClick={onReply} className="gap-2">
                <MessageCircle size={16} />
                Ответить
              </Button>
            )}
          </div>
        )}
      </Card>
    </motion.div>
  );
}

function Building2({ size, className }: { size?: number, className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size || 24} 
      height={size || 24} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/>
      <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/>
      <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/>
      <path d="M10 6h4"/>
      <path d="M10 10h4"/>
      <path d="M10 14h4"/>
      <path d="M10 18h4"/>
    </svg>
  );
}
