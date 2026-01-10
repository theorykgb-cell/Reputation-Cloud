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
  md: { star: 20, gap: 2, text: "text-sm" },
  lg: { star: 28, gap: 3, text: "text-lg" },
  xl: { star: 36, gap: 4, text: "text-xl" },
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
          <linearGradient id={`gem-gradient-${baseId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5eead4" />
            <stop offset="25%" stopColor="#14b8a6" />
            <stop offset="50%" stopColor="#0d9488" />
            <stop offset="75%" stopColor="#0f766e" />
            <stop offset="100%" stopColor="#115e59" />
          </linearGradient>
          <linearGradient id={`gem-shine-${baseId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#99f6e4" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#2dd4bf" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0d9488" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`gem-empty-${baseId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e5e7eb" />
            <stop offset="50%" stopColor="#d1d5db" />
            <stop offset="100%" stopColor="#9ca3af" />
          </linearGradient>
          <filter id={`gem-glow-${baseId}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1" result="blur" />
            <feFlood floodColor="#14b8a6" floodOpacity="0.4" result="color" />
            <feComposite in="color" in2="blur" operator="in" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      {stars.map(({ index, fillPercent }) => (
        <GemStar
          key={index}
          size={starSize}
          fillPercent={fillPercent}
          baseId={baseId}
          animated={animated}
          delay={index * 0.06}
          starIndex={index}
        />
      ))}

      {showValue && (
        <span 
          className={`ml-1.5 font-semibold ${textSize} text-teal-600 dark:text-teal-400`}
          data-testid="rating-value"
        >
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}

interface GemStarProps {
  size: number;
  fillPercent: number;
  baseId: string;
  animated: boolean;
  delay: number;
  starIndex: number;
}

function GemStar({ size, fillPercent, baseId, animated, delay, starIndex }: GemStarProps) {
  const isFilled = fillPercent > 0;
  const isFullyFilled = fillPercent >= 1;
  const maskId = `gem-mask-${baseId}-${starIndex}`;

  const gemPath = "M12 2L17 8L12 22L7 8L12 2Z";
  const gemLeftFacet = "M12 2L7 8L12 14L12 2Z";
  const gemRightFacet = "M12 2L17 8L12 14L12 2Z";
  const gemBottomLeft = "M7 8L12 14L12 22L7 8Z";
  const gemBottomRight = "M17 8L12 14L12 22L17 8Z";

  const StarContent = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={{
        filter: isFullyFilled ? `url(#gem-glow-${baseId})` : undefined,
      }}
    >
      {isFilled ? (
        <>
          <defs>
            <clipPath id={maskId}>
              <rect x="0" y="0" width={`${fillPercent * 100}%`} height="100%" />
            </clipPath>
          </defs>
          
          <path d={gemPath} fill={`url(#gem-empty-${baseId})`} />
          
          <g clipPath={`url(#${maskId})`}>
            <path d={gemLeftFacet} fill="#0d9488" />
            <path d={gemRightFacet} fill="#14b8a6" />
            <path d={gemBottomLeft} fill="#0f766e" />
            <path d={gemBottomRight} fill="#0d9488" />
            <path d={gemPath} fill={`url(#gem-shine-${baseId})`} opacity="0.6" />
            {isFullyFilled && (
              <>
                <polygon points="12,2 13,5 12,4 11,5" fill="white" opacity="0.7" />
                <polygon points="9,7 10,8 9,9" fill="white" opacity="0.4" />
              </>
            )}
          </g>
        </>
      ) : (
        <>
          <path d={gemLeftFacet} fill="#d1d5db" />
          <path d={gemRightFacet} fill="#e5e7eb" />
          <path d={gemBottomLeft} fill="#9ca3af" />
          <path d={gemBottomRight} fill="#d1d5db" />
        </>
      )}
    </svg>
  );

  if (animated && isFilled) {
    return (
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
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

  return (
    <div 
      className={`inline-flex items-center ${className}`} 
      style={{ gap: `${gap * 2}px` }} 
      data-testid="interactive-star-rating"
      role="radiogroup"
      aria-label="Rating"
    >
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id={`gem-shine-int-${baseId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#99f6e4" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#2dd4bf" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0d9488" stopOpacity="0" />
          </linearGradient>
          <filter id={`gem-glow-int-${baseId}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feFlood floodColor="#14b8a6" floodOpacity="0.5" result="color" />
            <feComposite in="color" in2="blur" operator="in" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      {Array.from({ length: maxStars }, (_, i) => {
        const starValue = i + 1;
        const isFilled = starValue <= rating;
        
        const gemLeftFacet = "M12 2L7 8L12 14L12 2Z";
        const gemRightFacet = "M12 2L17 8L12 14L12 2Z";
        const gemBottomLeft = "M7 8L12 14L12 22L7 8Z";
        const gemBottomRight = "M17 8L12 14L12 22L17 8Z";
        const gemPath = "M12 2L17 8L12 22L7 8L12 2Z";

        return (
          <motion.button
            key={i}
            type="button"
            onClick={() => onChange(starValue)}
            className="relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 rounded-sm"
            whileHover={{ scale: 1.15, y: -2 }}
            whileTap={{ scale: 0.9 }}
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
                filter: isFilled ? `url(#gem-glow-int-${baseId})` : undefined,
              }}
            >
              {isFilled ? (
                <>
                  <path d={gemLeftFacet} fill="#0d9488" />
                  <path d={gemRightFacet} fill="#14b8a6" />
                  <path d={gemBottomLeft} fill="#0f766e" />
                  <path d={gemBottomRight} fill="#0d9488" />
                  <path d={gemPath} fill={`url(#gem-shine-int-${baseId})`} opacity="0.6" />
                  <polygon points="12,2 13,5 12,4 11,5" fill="white" opacity="0.7" />
                </>
              ) : (
                <>
                  <path d={gemLeftFacet} fill="#d1d5db" />
                  <path d={gemRightFacet} fill="#e5e7eb" />
                  <path d={gemBottomLeft} fill="#9ca3af" />
                  <path d={gemBottomRight} fill="#d1d5db" />
                </>
              )}
            </svg>
          </motion.button>
        );
      })}
    </div>
  );
}
