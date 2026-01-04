import { type Review, type Response } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, MessageCircle, Flag, CheckCircle2, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { motion } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ReviewCardProps {
  review: Review & { author: { username: string }, responses: Response[] };
  onReply?: () => void;
  onFlag?: () => void;
  isOwner?: boolean;
}

export function ReviewCard({ review, onReply, onFlag, isOwner }: ReviewCardProps) {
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
              {review.author?.username?.substring(0, 2).toUpperCase() || "???"}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-semibold text-foreground">{review.author?.username || "Anonymous"}</h4>
                {review.proofUrl && (
                  <Badge variant="secondary" className="text-[10px] px-1.5 h-5 gap-1 text-green-700 bg-green-50 hover:bg-green-100">
                    <CheckCircle2 size={10} /> Verified Purchase
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      className={i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-muted"}
                    />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">• {format(new Date(review.createdAt!), "MMM d, yyyy")}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className={`px-2 py-1 rounded text-xs font-medium ${
              review.sentimentLabel === 'positive' ? 'bg-green-100 text-green-700' :
              review.sentimentLabel === 'negative' ? 'bg-red-100 text-red-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {review.sentimentScore}% Sentiment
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
                    <Flag className="mr-2 h-4 w-4" /> Flag as inappropriate
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        <p className="text-foreground/90 leading-relaxed mb-4">
          {review.text}
        </p>

        {review.category && (
          <Badge variant="outline" className="mb-4 text-xs font-normal text-muted-foreground">
            Category: {review.category}
          </Badge>
        )}

        {/* Business Responses */}
        {review.responses.length > 0 && (
          <div className="bg-muted/30 rounded-lg p-4 mt-4 border border-border/50">
            <div className="flex items-center gap-2 mb-2 text-sm font-semibold text-primary">
              <Building2 size={16} />
              Response from Business
            </div>
            <p className="text-sm text-muted-foreground">
              {review.responses[0].text}
            </p>
          </div>
        )}

        {/* Action Buttons for Business Owner */}
        {isOwner && review.responses.length === 0 && (
          <div className="mt-4 pt-4 border-t border-border flex justify-end">
            <Button size="sm" onClick={onReply} className="gap-2">
              <MessageCircle size={16} />
              Reply to Review
            </Button>
          </div>
        )}
      </Card>
    </motion.div>
  );
}

// Helper component for icon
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
