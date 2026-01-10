import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { User, Star, Crown, Award } from "lucide-react";
import { AUTHOR_LEVELS, type AuthorLevel } from "@shared/schema";
import { cn } from "@/lib/utils";

interface AuthorLevelCardProps {
  level: AuthorLevel;
  reviewsCount: number;
  videoReviewsCount: number;
  photoReviewsCount: number;
  totalEarned: number;
}

const levelIcons = {
  novice: User,
  expert: Star,
  insider: Crown,
  elite: Award,
};

const levelColors = {
  novice: "text-slate-500 bg-slate-500/10 border-slate-500/20",
  expert: "text-blue-500 bg-blue-500/10 border-blue-500/20",
  insider: "text-purple-500 bg-purple-500/10 border-purple-500/20",
  elite: "text-amber-500 bg-amber-500/10 border-amber-500/20",
};

export function AuthorLevelCard({
  level,
  reviewsCount,
  videoReviewsCount,
  photoReviewsCount,
  totalEarned,
}: AuthorLevelCardProps) {
  const currentLevelInfo = AUTHOR_LEVELS[level];
  const Icon = levelIcons[level];

  const levels = Object.entries(AUTHOR_LEVELS) as [AuthorLevel, typeof AUTHOR_LEVELS[AuthorLevel]][];
  const currentLevelIndex = levels.findIndex(([key]) => key === level);
  const nextLevel = levels[currentLevelIndex + 1];

  let progressToNext = 100;
  let reviewsToNext = 0;
  
  if (nextLevel) {
    const [, nextLevelInfo] = nextLevel;
    const currentMin = currentLevelInfo.minReviews;
    const nextMin = nextLevelInfo.minReviews;
    progressToNext = Math.min(100, ((reviewsCount - currentMin) / (nextMin - currentMin)) * 100);
    reviewsToNext = nextMin - reviewsCount;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          Ваш уровень автора
        </CardTitle>
        <CardDescription>
          Чем выше уровень, тем больше оплата за отзывы
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 mb-6">
          <div className={cn(
            "p-4 rounded-xl border-2",
            levelColors[level]
          )}>
            <Icon className="h-8 w-8" />
          </div>
          <div>
            <h3 className="text-xl font-bold">{currentLevelInfo.name}</h3>
            <p className="text-sm text-muted-foreground">
              Множитель оплаты: x{currentLevelInfo.paymentMultiplier}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-secondary/50 rounded-lg">
              <p className="text-2xl font-bold">{reviewsCount}</p>
              <p className="text-xs text-muted-foreground">Отзывов</p>
            </div>
            <div className="p-3 bg-secondary/50 rounded-lg">
              <p className="text-2xl font-bold">{photoReviewsCount}</p>
              <p className="text-xs text-muted-foreground">С фото</p>
            </div>
            <div className="p-3 bg-secondary/50 rounded-lg">
              <p className="text-2xl font-bold">{videoReviewsCount}</p>
              <p className="text-xs text-muted-foreground">С видео</p>
            </div>
          </div>

          <div className="p-4 bg-primary/5 rounded-lg border border-primary/10">
            <div className="flex justify-between text-sm mb-1">
              <span>Всего заработано</span>
              <span className="font-bold text-primary">{totalEarned} ₽</span>
            </div>
          </div>

          {nextLevel && (
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>До уровня «{nextLevel[1].name}»</span>
                <span className="text-muted-foreground">
                  {reviewsToNext} отзывов
                </span>
              </div>
              <Progress value={progressToNext} className="h-2" />
            </div>
          )}

          <div className="pt-4 border-t">
            <h4 className="text-sm font-medium mb-3">Все уровни</h4>
            <div className="space-y-2">
              {levels.map(([key, info]) => {
                const LevelIcon = levelIcons[key];
                const isActive = key === level;
                const isUnlocked = reviewsCount >= info.minReviews;
                
                return (
                  <div
                    key={key}
                    className={cn(
                      "flex items-center gap-3 p-2 rounded-lg transition-colors",
                      isActive && "bg-primary/10",
                      !isUnlocked && "opacity-50"
                    )}
                  >
                    <LevelIcon className={cn(
                      "h-4 w-4",
                      isActive && "text-primary"
                    )} />
                    <span className={cn(
                      "flex-1 text-sm",
                      isActive && "font-medium"
                    )}>
                      {info.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      от {info.minReviews} отзывов
                    </span>
                    <Badge variant="outline" className="text-xs">
                      x{info.paymentMultiplier}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
