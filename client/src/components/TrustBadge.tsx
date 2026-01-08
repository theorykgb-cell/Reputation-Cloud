import { 
  ShieldCheck, 
  Award, 
  Zap, 
  Star, 
  Crown, 
  Headphones, 
  Receipt 
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const BADGE_CONFIG = {
  verified: { 
    name: "Верифицирован", 
    description: "Документы компании проверены", 
    Icon: ShieldCheck,
    className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
  },
  trusted_seller: { 
    name: "Надёжный продавец", 
    description: "50+ положительных отзывов", 
    Icon: Award,
    className: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
  },
  fast_response: { 
    name: "Быстрый ответ", 
    description: "Среднее время ответа менее 24ч", 
    Icon: Zap,
    className: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
  },
  top_rated: { 
    name: "Высокий рейтинг", 
    description: "Рейтинг 4.5+ звёзд", 
    Icon: Star,
    className: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20"
  },
  category_leader: { 
    name: "Лидер категории", 
    description: "Топ-3 в своей категории", 
    Icon: Crown,
    className: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
  },
  premium_support: { 
    name: "Премиум поддержка", 
    description: "Платный тариф с расширенной поддержкой", 
    Icon: Headphones,
    className: "bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20"
  },
  verified_purchase: { 
    name: "Проверенные покупки", 
    description: "Отзывы с подтверждением покупки", 
    Icon: Receipt,
    className: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20"
  },
} as const;

export type BadgeType = keyof typeof BADGE_CONFIG;

interface TrustBadgeProps {
  type: BadgeType;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

export function TrustBadge({ 
  type, 
  size = "md", 
  showLabel = true,
  className 
}: TrustBadgeProps) {
  const config = BADGE_CONFIG[type];
  if (!config) return null;

  const { Icon, name, description } = config;

  const iconSizes = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  };

  const content = (
    <Badge 
      variant="outline"
      className={cn(
        "gap-1 font-medium border",
        config.className,
        size === "sm" && "text-xs px-1.5 py-0.5",
        size === "md" && "text-sm px-2 py-1",
        size === "lg" && "text-base px-3 py-1.5",
        className
      )}
      data-testid={`badge-trust-${type}`}
    >
      <Icon className={iconSizes[size]} />
      {showLabel && <span>{name}</span>}
    </Badge>
  );

  if (!showLabel) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          {content}
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-medium">{name}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return content;
}

interface TrustBadgeListProps {
  badges: BadgeType[];
  size?: "sm" | "md" | "lg";
  showLabels?: boolean;
  maxVisible?: number;
  className?: string;
}

export function TrustBadgeList({ 
  badges, 
  size = "md", 
  showLabels = true,
  maxVisible,
  className 
}: TrustBadgeListProps) {
  const visibleBadges = maxVisible ? badges.slice(0, maxVisible) : badges;
  const remainingCount = maxVisible ? badges.length - maxVisible : 0;

  return (
    <div className={cn("flex flex-wrap gap-1", className)} data-testid="trust-badge-list">
      {visibleBadges.map((badge) => (
        <TrustBadge 
          key={badge} 
          type={badge} 
          size={size} 
          showLabel={showLabels} 
        />
      ))}
      {remainingCount > 0 && (
        <Badge 
          variant="secondary" 
          className={cn(
            size === "sm" && "text-xs px-1.5 py-0.5",
            size === "md" && "text-sm px-2 py-1",
            size === "lg" && "text-base px-3 py-1.5",
          )}
          data-testid="badge-more-count"
        >
          +{remainingCount}
        </Badge>
      )}
    </div>
  );
}

interface TrustScoreProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

export function TrustScore({ 
  score, 
  size = "md",
  showLabel = true,
  className 
}: TrustScoreProps) {
  const getScoreColor = (s: number) => {
    if (s >= 80) return "text-emerald-600 dark:text-emerald-400";
    if (s >= 60) return "text-amber-600 dark:text-amber-400";
    if (s >= 40) return "text-orange-600 dark:text-orange-400";
    return "text-red-600 dark:text-red-400";
  };

  const getScoreLabel = (s: number) => {
    if (s >= 80) return "Отлично";
    if (s >= 60) return "Хорошо";
    if (s >= 40) return "Нормально";
    return "Требует внимания";
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-4xl",
  };

  return (
    <div className={cn("flex items-center gap-2", className)} data-testid="trust-score">
      <div className={cn("font-bold", textSizes[size], getScoreColor(score))}>
        {score}
      </div>
      {showLabel && (
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground">Индекс доверия</span>
          <span className={cn("text-sm font-medium", getScoreColor(score))}>
            {getScoreLabel(score)}
          </span>
        </div>
      )}
    </div>
  );
}

interface TrustScoreProgressProps {
  score: number;
  components?: {
    verified: number;
    rating: number;
    reviewCount: number;
    badges: number;
    profileComplete: number;
  };
  className?: string;
}

export function TrustScoreProgress({ score, components, className }: TrustScoreProgressProps) {
  const segments = [
    { key: "verified", label: "Верификация", max: 20 },
    { key: "rating", label: "Рейтинг", max: 20 },
    { key: "reviewCount", label: "Отзывы", max: 20 },
    { key: "badges", label: "Бейджи", max: 15 },
    { key: "profileComplete", label: "Профиль", max: 25 },
  ];

  return (
    <div className={cn("space-y-3", className)} data-testid="trust-score-progress">
      <div className="flex items-center justify-between">
        <TrustScore score={score} size="md" />
        <span className="text-sm text-muted-foreground">из 100</span>
      </div>
      
      <div className="h-3 rounded-full bg-muted overflow-hidden flex">
        {components && segments.map(({ key, max }) => {
          const value = components[key as keyof typeof components] || 0;
          const width = (value / 100) * 100;
          return (
            <div
              key={key}
              className={cn(
                "h-full transition-all duration-500",
                key === "verified" && "bg-emerald-500",
                key === "rating" && "bg-yellow-500",
                key === "reviewCount" && "bg-blue-500",
                key === "badges" && "bg-purple-500",
                key === "profileComplete" && "bg-pink-500",
              )}
              style={{ width: `${width}%` }}
            />
          );
        })}
      </div>

      {components && (
        <div className="grid grid-cols-2 gap-2 text-sm">
          {segments.map(({ key, label, max }) => {
            const value = components[key as keyof typeof components] || 0;
            return (
              <div key={key} className="flex items-center justify-between">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-medium">{Math.round(value)}/{max}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
