import { motion } from "framer-motion";
import { useId, useMemo } from "react";

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: "sm" | "md" | "lg" | "xl";
  showValue?: boolean;
  animated?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { star: 16, gap: 2, text: "text-xs" },
  md: { star: 20, gap: 3, text: "text-sm" },
  lg: { star: 28, gap: 4, text: "text-base" },
  xl: { star: 36, gap: 5, text: "text-lg" },
};

export function StarRating({
  rating,
  maxStars = 5,
  size = "md",
  showValue = false,
  animated = true,
  className = "",
}: StarRatingProps) {
  const { star: starSize, gap, text: textSize } = sizeMap[size];
  const clampedRating = Math.max(0, Math.min(rating, maxStars));
  const baseId = useId();
  
  const gradientId = `star-gradient-${baseId}`;
  const glowId = `star-glow-${baseId}`;

  const stars = useMemo(() => {
    return Array.from({ length: maxStars }, (_, i) => {
      const fillPercent = Math.max(0, Math.min(1, clampedRating - i));
      return { index: i, fillPercent };
    });
  }, [maxStars, clampedRating]);

  return (
    <div className={`inline-flex items-center ${className}`} style={{ gap: `${gap}px` }} data-testid="star-rating">
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" />
            <stop offset="50%" stopColor="hsl(174 60% 51%)" />
            <stop offset="100%" stopColor="hsl(var(--accent))" />
          </linearGradient>
          <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      {stars.map(({ index, fillPercent }) => (
        <Star
          key={index}
          size={starSize}
          fillPercent={fillPercent}
          gradientId={gradientId}
          glowId={glowId}
          animated={animated}
          delay={index * 0.1}
          maskId={`star-mask-${baseId}-${index}`}
        />
      ))}

      {showValue && (
        <span className={`ml-1.5 font-semibold bg-gradient-to-r from-primary via-teal-400 to-accent bg-clip-text text-transparent ${textSize}`} data-testid="rating-value">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}

interface StarProps {
  size: number;
  fillPercent: number;
  gradientId: string;
  glowId: string;
  animated: boolean;
  delay: number;
  maskId: string;
}

function Star({ size, fillPercent, gradientId, glowId, animated, delay, maskId }: StarProps) {
  const isFilled = fillPercent > 0;
  const isFullyFilled = fillPercent >= 1;

  const starPath = "M12 2L14.09 8.26L21 9.27L16 14.14L17.18 21.02L12 17.77L6.82 21.02L8 14.14L3 9.27L9.91 8.26L12 2Z";

  const StarContent = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className="relative"
      style={{
        filter: isFullyFilled ? `url(#${glowId})` : undefined,
      }}
    >
      <defs>
        <clipPath id={maskId}>
          <rect x="0" y="0" width={`${fillPercent * 100}%`} height="100%" />
        </clipPath>
      </defs>

      <path
        d={starPath}
        className="fill-muted/30 dark:fill-muted/20"
        stroke="hsl(var(--border))"
        strokeWidth="0.5"
        style={{
          filter: "blur(0.3px)",
        }}
      />

      {isFilled && (
        <g clipPath={`url(#${maskId})`}>
          <path
            d={starPath}
            fill={`url(#${gradientId})`}
            className="drop-shadow-sm"
          />
          <path
            d={starPath}
            fill="none"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="0.5"
            style={{
              filter: "blur(0.5px)",
            }}
          />
        </g>
      )}

      {isFullyFilled && (
        <path
          d={starPath}
          fill="none"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="0.3"
          className="animate-pulse"
          style={{
            animationDuration: "2s",
          }}
        />
      )}
    </svg>
  );

  if (animated && isFilled) {
    return (
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 15,
          delay,
        }}
      >
        {StarContent}
      </motion.div>
    );
  }

  return StarContent;
}

interface InteractiveStarRatingProps {
  rating: number;
  onChange: (rating: number) => void;
  maxStars?: number;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export function InteractiveStarRating({
  rating,
  onChange,
  maxStars = 5,
  size = "lg",
  className = "",
}: InteractiveStarRatingProps) {
  const { star: starSize, gap } = sizeMap[size];
  const baseId = useId();
  
  const gradientId = `star-gradient-interactive-${baseId}`;
  const glowId = `star-glow-interactive-${baseId}`;

  return (
    <div 
      className={`inline-flex items-center ${className}`} 
      style={{ gap: `${gap * 1.5}px` }} 
      data-testid="interactive-star-rating"
      role="radiogroup"
      aria-label="Rating"
    >
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" />
            <stop offset="50%" stopColor="hsl(174 60% 51%)" />
            <stop offset="100%" stopColor="hsl(var(--accent))" />
          </linearGradient>
          <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      {Array.from({ length: maxStars }, (_, i) => {
        const starValue = i + 1;
        const isFilled = starValue <= rating;
        const starPath = "M12 2L14.09 8.26L21 9.27L16 14.14L17.18 21.02L12 17.77L6.82 21.02L8 14.14L3 9.27L9.91 8.26L12 2Z";

        return (
          <motion.button
            key={i}
            type="button"
            onClick={() => onChange(starValue)}
            className="relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-sm"
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.95 }}
            data-testid={`star-button-${starValue}`}
            role="radio"
            aria-checked={starValue === rating}
            aria-label={`${starValue} star${starValue > 1 ? 's' : ''}`}
          >
            <svg
              width={starSize}
              height={starSize}
              viewBox="0 0 24 24"
              fill="none"
              style={{
                filter: isFilled ? `url(#${glowId})` : undefined,
              }}
            >
              {isFilled ? (
                <>
                  <path
                    d={starPath}
                    fill={`url(#${gradientId})`}
                  />
                  <path
                    d={starPath}
                    fill="none"
                    stroke="rgba(255,255,255,0.3)"
                    strokeWidth="0.5"
                  />
                </>
              ) : (
                <path
                  d={starPath}
                  className="fill-muted/30 dark:fill-muted/20 transition-colors duration-200"
                  stroke="hsl(var(--border))"
                  strokeWidth="1"
                />
              )}
            </svg>
          </motion.button>
        );
      })}
    </div>
  );
}
