import { motion } from "framer-motion";

interface GemRatingProps {
  rating: number;
  maxRating?: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
}

const Gem = ({ 
  filled, 
  index, 
  size 
}: { 
  filled: boolean; 
  index: number; 
  size: "sm" | "md" | "lg";
}) => {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
  };

  const colors = [
    { filled: "#2563eb", empty: "#93c5fd" },
    { filled: "#1d4ed8", empty: "#93c5fd" },
    { filled: "#0d9488", empty: "#99f6e4" },
    { filled: "#059669", empty: "#6ee7b7" },
    { filled: "#10b981", empty: "#6ee7b7" },
  ];

  const color = colors[index % colors.length];

  return (
    <motion.svg
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ 
        delay: index * 0.08, 
        type: "spring", 
        stiffness: 260, 
        damping: 20 
      }}
      whileHover={{ scale: 1.2, rotate: 15 }}
      className={`${sizeClasses[size]} ${filled ? "gem-glow" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      style={{ color: filled ? color.filled : color.empty }}
    >
      <motion.path
        d="M12 2L4 8L12 22L20 8L12 2Z"
        fill={filled ? color.filled : "transparent"}
        stroke={filled ? color.filled : color.empty}
        strokeWidth="1.5"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: index * 0.08 + 0.2, duration: 0.4 }}
      />
      <motion.path
        d="M4 8H20"
        stroke={filled ? "rgba(255,255,255,0.4)" : color.empty}
        strokeWidth="1"
        strokeLinecap="round"
      />
      <motion.path
        d="M12 2L8 8L12 22"
        stroke={filled ? "rgba(255,255,255,0.3)" : "transparent"}
        strokeWidth="0.5"
        strokeLinecap="round"
      />
      <motion.path
        d="M12 2L16 8L12 22"
        stroke={filled ? "rgba(0,0,0,0.2)" : "transparent"}
        strokeWidth="0.5"
        strokeLinecap="round"
      />
    </motion.svg>
  );
};

export function GemRating({ 
  rating, 
  maxRating = 5, 
  size = "md",
  showValue = true 
}: GemRatingProps) {
  const gems = Array.from({ length: maxRating }, (_, i) => i < Math.round(rating));

  return (
    <div className="flex items-center gap-1.5" data-testid="gem-rating">
      <div className="flex items-center gap-0.5">
        {gems.map((filled, index) => (
          <Gem key={index} filled={filled} index={index} size={size} />
        ))}
      </div>
      {showValue && (
        <span className="ml-1.5 text-sm font-medium text-muted-foreground">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}

// Wrapper for backwards compatibility with existing code
interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: "sm" | "md" | "lg" | "xl";
  showValue?: boolean;
  animated?: boolean;
  className?: string;
}

export function StarRating({
  rating,
  maxStars = 5,
  size = "md",
  showValue = false,
  className = "",
}: StarRatingProps) {
  const mappedSize = size === "xl" ? "lg" : size;
  return (
    <div className={className}>
      <GemRating rating={rating} maxRating={maxStars} size={mappedSize} showValue={showValue} />
    </div>
  );
}

// Interactive version for forms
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
  const sizeClasses = {
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: "w-10 h-10",
    xl: "w-12 h-12",
  };

  const colors = [
    { filled: "#2563eb", empty: "#93c5fd" },
    { filled: "#1d4ed8", empty: "#93c5fd" },
    { filled: "#0d9488", empty: "#99f6e4" },
    { filled: "#059669", empty: "#6ee7b7" },
    { filled: "#10b981", empty: "#6ee7b7" },
  ];

  return (
    <div 
      className={`flex items-center gap-2 ${className}`}
      data-testid="interactive-star-rating"
      role="radiogroup"
      aria-label="Rating"
    >
      {Array.from({ length: maxStars }, (_, i) => {
        const starValue = i + 1;
        const isFilled = starValue <= rating;
        const color = colors[i % colors.length];

        return (
          <motion.button
            key={i}
            type="button"
            onClick={() => onChange(starValue)}
            className="relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 rounded-sm"
            whileHover={{ scale: 1.2, rotate: 15 }}
            whileTap={{ scale: 0.9 }}
            data-testid={`star-button-${starValue}`}
            role="radio"
            aria-checked={starValue === rating}
            aria-label={`${starValue} star${starValue > 1 ? 's' : ''}`}
          >
            <svg
              className={`${sizeClasses[size]} ${isFilled ? "gem-glow" : ""}`}
              viewBox="0 0 24 24"
              fill="none"
              style={{ color: isFilled ? color.filled : color.empty }}
            >
              <path
                d="M12 2L4 8L12 22L20 8L12 2Z"
                fill={isFilled ? color.filled : "transparent"}
                stroke={isFilled ? color.filled : color.empty}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M4 8H20"
                stroke={isFilled ? "rgba(255,255,255,0.4)" : color.empty}
                strokeWidth="1"
                strokeLinecap="round"
              />
              <path
                d="M12 2L8 8L12 22"
                stroke={isFilled ? "rgba(255,255,255,0.3)" : "transparent"}
                strokeWidth="0.5"
                strokeLinecap="round"
              />
              <path
                d="M12 2L16 8L12 22"
                stroke={isFilled ? "rgba(0,0,0,0.2)" : "transparent"}
                strokeWidth="0.5"
                strokeLinecap="round"
              />
            </svg>
          </motion.button>
        );
      })}
    </div>
  );
}
