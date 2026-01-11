import { Helmet } from "react-helmet-async";

interface SEOProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: "website" | "article" | "profile" | "business.business";
  noindex?: boolean;
  keywords?: string[];
}

export function SEO({
  title = "Wikick - Управление репутацией бизнеса",
  description = "Wikick - платформа управления репутацией бизнеса. Собирайте отзывы, анализируйте настроения клиентов, увеличивайте доверие к вашему бизнесу.",
  canonicalUrl,
  ogImage = "/og-image.png",
  ogType = "website",
  noindex = false,
  keywords = [],
}: SEOProps) {
  const fullTitle = title.includes("Wikick") ? title : `${title} | Wikick`;
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  const canonical = canonicalUrl ? `${baseUrl}${canonicalUrl}` : undefined;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords.length > 0 && <meta name="keywords" content={keywords.join(", ")} />}
      
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      {canonical && <link rel="canonical" href={canonical} />}
      
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      {canonical && <meta property="og:url" content={canonical} />}
      <meta property="og:image" content={`${baseUrl}${ogImage}`} />
      <meta property="og:locale" content="ru_RU" />
      <meta property="og:site_name" content="Wikick" />
      
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={`${baseUrl}${ogImage}`} />
    </Helmet>
  );
}

interface BusinessJsonLdProps {
  business: {
    id: number;
    name: string;
    description?: string | null;
    address?: string | null;
    city?: string | null;
    phone?: string | null;
    website?: string | null;
    logoUrl?: string | null;
    openingHours?: string | null;
    category?: string | null;
  };
  rating?: number;
  reviewCount?: number;
  reviews?: Array<{
    id: number;
    rating: number;
    content: string;
    authorName?: string;
    createdAt?: string;
  }>;
}

export function BusinessJsonLd({ business, rating, reviewCount, reviews = [] }: BusinessJsonLdProps) {
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${baseUrl}/business/${business.id}`,
    name: business.name,
    description: business.description || undefined,
    url: `${baseUrl}/business/${business.id}`,
  };

  if (business.address || business.city) {
    jsonLd.address = {
      "@type": "PostalAddress",
      streetAddress: business.address || undefined,
      addressLocality: business.city || undefined,
      addressCountry: "RU",
    };
  }

  if (business.phone) {
    jsonLd.telephone = business.phone;
  }

  if (business.website) {
    jsonLd.sameAs = business.website.startsWith("http") 
      ? business.website 
      : `https://${business.website}`;
  }

  if (business.logoUrl) {
    jsonLd.image = business.logoUrl.startsWith("http") 
      ? business.logoUrl 
      : `${baseUrl}${business.logoUrl}`;
  }

  if (rating && reviewCount && reviewCount > 0) {
    jsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: rating.toFixed(1),
      bestRating: "5",
      worstRating: "1",
      ratingCount: reviewCount,
      reviewCount: reviewCount,
    };
  }

  if (reviews.length > 0) {
    jsonLd.review = reviews.slice(0, 10).map(review => ({
      "@type": "Review",
      reviewRating: {
        "@type": "Rating",
        ratingValue: review.rating,
        bestRating: "5",
        worstRating: "1",
      },
      author: {
        "@type": "Person",
        name: review.authorName || "Аноним",
      },
      reviewBody: review.content,
      datePublished: review.createdAt,
    }));
  }

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(jsonLd)}
      </script>
    </Helmet>
  );
}

interface BreadcrumbJsonLdProps {
  items: Array<{
    name: string;
    url: string;
  }>;
}

export function BreadcrumbJsonLd({ items }: BreadcrumbJsonLdProps) {
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${baseUrl}${item.url}`,
    })),
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(jsonLd)}
      </script>
    </Helmet>
  );
}

interface OrganizationJsonLdProps {
  name?: string;
  url?: string;
  logo?: string;
  description?: string;
}

export function OrganizationJsonLd({
  name = "Wikick",
  url,
  logo = "/logo.png",
  description = "Платформа управления репутацией бизнеса",
}: OrganizationJsonLdProps) {
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    url: url || baseUrl,
    logo: `${baseUrl}${logo}`,
    description,
    sameAs: [],
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(jsonLd)}
      </script>
    </Helmet>
  );
}

interface FAQJsonLdProps {
  questions: Array<{
    question: string;
    answer: string;
  }>;
}

export function FAQJsonLd({ questions }: FAQJsonLdProps) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map(q => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: q.answer,
      },
    })),
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(jsonLd)}
      </script>
    </Helmet>
  );
}
