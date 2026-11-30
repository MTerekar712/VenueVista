import React from 'react';
import { Star, ExternalLink } from 'lucide-react';

/**
 * Displays verified Google Places rating, review count, and required Google attribution.
 * Never fabricates ratings: shows a clean "Rating not available" fallback when absent.
 */
export default function GoogleRatingBadge({
  googleRating,
  googleReviewCount,
  googleMapsUri,
  compact = false,
}) {
  const hasRating = typeof googleRating === 'number' && googleRating > 0;

  if (!hasRating) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 text-muted ${
          compact ? 'text-xs' : 'text-xs sm:text-sm'
        }`}
      >
        <Star className="w-3.5 h-3.5 text-gray-300 shrink-0" />
        <span>Rating not available</span>
      </div>
    );
  }

  const content = (
    <div
      className={`inline-flex items-center flex-wrap gap-1.5 ${
        compact ? 'text-xs' : 'text-xs sm:text-sm'
      }`}
    >
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold/15 text-dark font-semibold">
        <Star className="w-3.5 h-3.5 text-gold fill-gold shrink-0" />
        <span>{googleRating.toFixed(1)}/5</span>
      </span>

      {typeof googleReviewCount === 'number' && googleReviewCount >= 0 && (
        <span className="text-muted">
          ({googleReviewCount.toLocaleString('en-IN')} {googleReviewCount === 1 ? 'review' : 'reviews'})
        </span>
      )}

      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted border border-gray-200 rounded px-1.5 py-0.5 bg-white/80">
        <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        <span>Google</span>
      </span>

      {!compact && googleMapsUri && (
        <ExternalLink className="w-3 h-3 text-muted shrink-0" aria-hidden="true" />
      )}
    </div>
  );

  if (!compact && googleMapsUri) {
    return (
      <a
        href={googleMapsUri}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center hover:opacity-85 transition-opacity"
        title="View on Google Maps"
      >
        {content}
      </a>
    );
  }

  return content;
}
