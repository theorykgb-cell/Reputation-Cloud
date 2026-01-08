import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Star, ShieldCheck, BadgeCheck, Clock, Award, Crown, HeartHandshake, ShoppingCart } from "lucide-react";

type BadgeType = 'verified' | 'trusted_seller' | 'fast_response' | 'top_rated' | 'category_leader' | 'premium_support' | 'verified_purchase';

interface WidgetData {
  business: {
    id: number;
    name: string;
    logoUrl: string | null;
    verified: boolean;
  };
  stats: {
    averageRating: number;
    reviewCount: number;
    trustScore: number;
  };
  badges: BadgeType[];
}

const badgeConfig: Record<BadgeType, { icon: React.ReactNode; label: string; color: string }> = {
  verified: {
    icon: <ShieldCheck className="h-3 w-3" />,
    label: 'Проверен',
    color: '#10b981'
  },
  trusted_seller: {
    icon: <HeartHandshake className="h-3 w-3" />,
    label: 'Надёжный',
    color: '#f59e0b'
  },
  fast_response: {
    icon: <Clock className="h-3 w-3" />,
    label: 'Быстрый',
    color: '#3b82f6'
  },
  top_rated: {
    icon: <Award className="h-3 w-3" />,
    label: 'Топ',
    color: '#eab308'
  },
  category_leader: {
    icon: <Crown className="h-3 w-3" />,
    label: 'Лидер',
    color: '#a855f7'
  },
  premium_support: {
    icon: <BadgeCheck className="h-3 w-3" />,
    label: 'Премиум',
    color: '#ec4899'
  },
  verified_purchase: {
    icon: <ShoppingCart className="h-3 w-3" />,
    label: 'Покупка',
    color: '#06b6d4'
  },
};

function pluralizeReviews(count: number): string {
  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;
  if (lastTwoDigits >= 11 && lastTwoDigits <= 19) return 'отзывов';
  if (lastDigit === 1) return 'отзыв';
  if (lastDigit >= 2 && lastDigit <= 4) return 'отзыва';
  return 'отзывов';
}

export default function EmbedTrustWidget() {
  const { id } = useParams<{ id: string }>();
  const businessId = id ? parseInt(id) : null;

  const { data: widget, isLoading, error } = useQuery<WidgetData>({
    queryKey: ['/api/widget', businessId],
    queryFn: async () => {
      const res = await fetch(`/api/widget/${businessId}`);
      if (!res.ok) throw new Error('Failed to load widget');
      return res.json();
    },
    enabled: !!businessId,
    refetchInterval: 60000,
  });

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        backgroundColor: '#fafafa',
        padding: '16px',
      }}>
        <div style={{
          width: '20px',
          height: '20px',
          border: '2px solid #e5e7eb',
          borderTopColor: '#0d9488',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error || !widget) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '80px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        backgroundColor: '#fafafa',
        color: '#6b7280',
        fontSize: '12px',
        padding: '16px',
      }}>
        Виджет недоступен
      </div>
    );
  }

  const rating = widget.stats?.averageRating ?? 0;
  const reviewCount = widget.stats?.reviewCount ?? 0;
  const trustScore = widget.stats?.trustScore ?? 0;
  const badges = widget.badges ?? [];
  const businessName = widget.business?.name ?? 'Компания';
  const logoUrl = widget.business?.logoUrl;

  const stars = [];
  for (let i = 1; i <= 5; i++) {
    const fill = i <= Math.round(rating) ? '#fbbf24' : '#e5e7eb';
    stars.push(
      <Star key={i} style={{ width: '14px', height: '14px', fill, color: fill }} />
    );
  }

  const displayBadges = badges.slice(0, 3);

  return (
    <div 
      style={{
        fontFamily: 'system-ui, -apple-system, sans-serif',
        backgroundColor: 'white',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        padding: '16px',
        maxWidth: '320px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      }}
      data-testid="embed-trust-widget-container"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        {logoUrl ? (
          <img 
            src={logoUrl}
            alt={businessName}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              objectFit: 'cover',
            }}
            data-testid="img-business-logo"
          />
        ) : (
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            backgroundColor: '#0d9488',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '14px',
          }} data-testid="img-wikick-logo">
            W
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div 
            style={{ 
              fontSize: '14px', 
              fontWeight: 600, 
              color: '#111827',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
            data-testid="text-business-name"
          >
            {businessName}
          </div>
          <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '2px' }} data-testid="text-review-count">
            {reviewCount} {pluralizeReviews(reviewCount)}
          </div>
        </div>
      </div>

      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        gap: '8px',
        marginBottom: '12px',
        padding: '10px 12px',
        backgroundColor: '#f0fdfa',
        borderRadius: '8px',
        border: '1px solid #99f6e4',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }} data-testid="rating-stars">
          {stars}
        </div>
        <span 
          style={{ 
            fontSize: '18px', 
            fontWeight: 700, 
            color: '#0d9488',
          }}
          data-testid="text-rating-value"
        >
          {rating.toFixed(1)}
        </span>
        <span style={{ fontSize: '12px', color: '#374151', fontWeight: 500 }}>
          по оценке Wikick
        </span>
      </div>

      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginBottom: '12px',
        padding: '8px 10px',
        backgroundColor: '#f9fafb',
        borderRadius: '8px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ShieldCheck style={{ width: '16px', height: '16px', color: '#0d9488' }} />
          <span style={{ fontSize: '12px', fontWeight: 500, color: '#374151' }}>Индекс доверия</span>
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <div style={{
            width: '80px',
            height: '6px',
            backgroundColor: '#e5e7eb',
            borderRadius: '3px',
            overflow: 'hidden',
          }}>
            <div style={{
              width: `${trustScore}%`,
              height: '100%',
              backgroundColor: trustScore >= 70 ? '#10b981' : trustScore >= 40 ? '#f59e0b' : '#ef4444',
              borderRadius: '3px',
              transition: 'width 0.3s ease',
            }} />
          </div>
          <span 
            style={{ 
              fontSize: '12px', 
              fontWeight: 600, 
              color: trustScore >= 70 ? '#10b981' : trustScore >= 40 ? '#f59e0b' : '#ef4444',
            }}
            data-testid="text-trust-score"
          >
            {trustScore}%
          </span>
        </div>
      </div>

      {displayBadges.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }} data-testid="badges-container">
          {displayBadges.map((badge) => {
            const config = badgeConfig[badge];
            if (!config) return null;
            return (
              <div
                key={badge}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 8px',
                  backgroundColor: `${config.color}15`,
                  color: config.color,
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: 500,
                }}
                data-testid={`badge-${badge}`}
              >
                {config.icon}
                <span>{config.label}</span>
              </div>
            );
          })}
        </div>
      )}

      <a 
        href={`https://wikick.replit.app/businesses/${businessId}`}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          padding: '8px',
          backgroundColor: '#0d9488',
          color: 'white',
          borderRadius: '8px',
          textDecoration: 'none',
          fontSize: '12px',
          fontWeight: 500,
          transition: 'background-color 0.2s',
        }}
        data-testid="link-view-reviews"
      >
        <Star style={{ width: '14px', height: '14px' }} />
        Читать отзывы на Wikick
      </a>

      <div style={{ 
        marginTop: '10px', 
        textAlign: 'center', 
        fontSize: '10px', 
        color: '#9ca3af',
      }}>
        Работает на Wikick
      </div>
    </div>
  );
}
