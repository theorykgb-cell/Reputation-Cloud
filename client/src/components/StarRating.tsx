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
  sm: { star: 18, gap: 1, text: "text-xs" },
  md: { star: 24, gap: 2, text: "text-sm" },
  lg: { star: 32, gap: 3, text: "text-lg" },
  xl: { star: 44, gap: 4, text: "text-xl" },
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
          <linearGradient id={`gold-gradient-${baseId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff7cc" />
            <stop offset="20%" stopColor="#ffd700" />
            <stop offset="40%" stopColor="#ffb800" />
            <stop offset="60%" stopColor="#ffd700" />
            <stop offset="80%" stopColor="#ffcc00" />
            <stop offset="100%" stopColor="#ffa500" />
          </linearGradient>
          <linearGradient id={`gold-shine-${baseId}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fffde8" stopOpacity="0.9" />
            <stop offset="30%" stopColor="#ffd700" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#ff8c00" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`chrome-gradient-${baseId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8f8f8" />
            <stop offset="25%" stopColor="#d4d4d4" />
            <stop offset="50%" stopColor="#f0f0f0" />
            <stop offset="75%" stopColor="#c0c0c0" />
            <stop offset="100%" stopColor="#a8a8a8" />
          </linearGradient>
          <filter id={`gold-glow-${baseId}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feFlood floodColor="#ffd700" floodOpacity="0.6" result="color" />
            <feComposite in="color" in2="blur" operator="in" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id={`chrome-glow-${baseId}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="0.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      {stars.map(({ index, fillPercent }) => (
        <GoldenStar
          key={index}
          size={starSize}
          fillPercent={fillPercent}
          baseId={baseId}
          animated={animated}
          delay={index * 0.08}
          starIndex={index}
        />
      ))}

      {showValue && (
        <span 
          className={`ml-2 font-bold ${textSize}`}
          style={{
            background: 'linear-gradient(135deg, #fff7cc 0%, #ffd700 30%, #ffb800 70%, #ffa500 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 1px 2px rgba(255, 165, 0, 0.3)',
          }}
          data-testid="rating-value"
        >
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}

interface GoldenStarProps {
  size: number;
  fillPercent: number;
  baseId: string;
  animated: boolean;
  delay: number;
  starIndex: number;
}

function GoldenStar({ size, fillPercent, baseId, animated, delay, starIndex }: GoldenStarProps) {
  const isFilled = fillPercent > 0;
  const isFullyFilled = fillPercent >= 1;
  const maskId = `star-mask-${baseId}-${starIndex}`;

  const starPath = "M12 2L14.4 8.2L21 9L16 13.6L17.4 21L12 17.4L6.6 21L8 13.6L3 9L9.6 8.2L12 2Z";
  const innerPath = "M12 4.5L13.8 9L18.5 9.6L15 12.8L16 18L12 15.5L8 18L9 12.8L5.5 9.6L10.2 9L12 4.5Z";

  const StarContent = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={{
        filter: isFullyFilled ? `url(#gold-glow-${baseId})` : `url(#chrome-glow-${baseId})`,
      }}
    >
      {isFilled ? (
        <>
          <defs>
            <clipPath id={maskId}>
              <rect x="0" y="0" width={`${fillPercent * 100}%`} height="100%" />
            </clipPath>
          </defs>
          
          <path
            d={starPath}
            fill={`url(#chrome-gradient-${baseId})`}
            stroke="#b0b0b0"
            strokeWidth="0.3"
          />
          
          <g clipPath={`url(#${maskId})`}>
            <path
              d={starPath}
              fill={`url(#gold-gradient-${baseId})`}
              stroke="#cc9900"
              strokeWidth="0.4"
            />
            <path
              d={innerPath}
              fill={`url(#gold-shine-${baseId})`}
            />
            {isFullyFilled && (
              <>
                <circle cx="10" cy="7" r="0.8" fill="white" opacity="0.9">
                  <animate attributeName="opacity" values="0.9;0.4;0.9" dur="2s" repeatCount="indefinite" />
                </circle>
                <circle cx="14" cy="10" r="0.5" fill="white" opacity="0.7">
                  <animate attributeName="opacity" values="0.7;0.3;0.7" dur="1.5s" repeatCount="indefinite" />
                </circle>
                <circle cx="8" cy="13" r="0.4" fill="white" opacity="0.6">
                  <animate attributeName="opacity" values="0.6;0.2;0.6" dur="1.8s" repeatCount="indefinite" />
                </circle>
              </>
            )}
          </g>
        </>
      ) : (
        <>
          <path
            d={starPath}
            fill={`url(#chrome-gradient-${baseId})`}
            stroke="#b0b0b0"
            strokeWidth="0.4"
          />
          <path
            d={innerPath}
            fill="rgba(255,255,255,0.4)"
          />
        </>
      )}
    </svg>
  );

  if (animated && isFilled) {
    return (
      <motion.div
        initial={{ scale: 0.6, opacity: 0, rotateY: -30 }}
        animate={{ scale: 1, opacity: 1, rotateY: 0 }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 12,
          delay,
        }}
        style={{ perspective: "100px" }}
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
          <linearGradient id={`gold-gradient-int-${baseId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff7cc" />
            <stop offset="20%" stopColor="#ffd700" />
            <stop offset="40%" stopColor="#ffb800" />
            <stop offset="60%" stopColor="#ffd700" />
            <stop offset="80%" stopColor="#ffcc00" />
            <stop offset="100%" stopColor="#ffa500" />
          </linearGradient>
          <linearGradient id={`gold-shine-int-${baseId}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fffde8" stopOpacity="0.9" />
            <stop offset="30%" stopColor="#ffd700" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#ff8c00" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`chrome-gradient-int-${baseId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8f8f8" />
            <stop offset="25%" stopColor="#d4d4d4" />
            <stop offset="50%" stopColor="#f0f0f0" />
            <stop offset="75%" stopColor="#c0c0c0" />
            <stop offset="100%" stopColor="#a8a8a8" />
          </linearGradient>
          <filter id={`gold-glow-int-${baseId}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feFlood floodColor="#ffd700" floodOpacity="0.7" result="color" />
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
        const starPath = "M12 2L14.4 8.2L21 9L16 13.6L17.4 21L12 17.4L6.6 21L8 13.6L3 9L9.6 8.2L12 2Z";
        const innerPath = "M12 4.5L13.8 9L18.5 9.6L15 12.8L16 18L12 15.5L8 18L9 12.8L5.5 9.6L10.2 9L12 4.5Z";

        return (
          <motion.button
            key={i}
            type="button"
            onClick={() => onChange(starValue)}
            className="relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 rounded-sm"
            whileHover={{ scale: 1.2, rotateZ: 5 }}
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
                filter: isFilled ? `url(#gold-glow-int-${baseId})` : undefined,
              }}
            >
              {isFilled ? (
                <>
                  <path
                    d={starPath}
                    fill={`url(#gold-gradient-int-${baseId})`}
                    stroke="#cc9900"
                    strokeWidth="0.4"
                  />
                  <path
                    d={innerPath}
                    fill={`url(#gold-shine-int-${baseId})`}
                  />
                  <circle cx="10" cy="7" r="0.8" fill="white" opacity="0.8" />
                  <circle cx="14" cy="10" r="0.5" fill="white" opacity="0.6" />
                </>
              ) : (
                <>
                  <path
                    d={starPath}
                    fill={`url(#chrome-gradient-int-${baseId})`}
                    stroke="#b0b0b0"
                    strokeWidth="0.4"
                    className="transition-all duration-200"
                  />
                  <path
                    d={innerPath}
                    fill="rgba(255,255,255,0.4)"
                  />
                </>
              )}
            </svg>
          </motion.button>
        );
      })}
    </div>
  );
}
