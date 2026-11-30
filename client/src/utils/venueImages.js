/**
 * Centralized venue image helpers and category-based fallbacks.
 * Prevents broken image icons and layout shifts across cards, galleries,
 * AI recommendations, user profiles, and admin previews.
 */

export const CATEGORY_FALLBACK_IMAGES = {
  'Banquet Hall': 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1080&auto=format&fit=crop&q=80',
  'Lawn/Farmhouse': 'https://images.unsplash.com/photo-1510076857177-7470076d4098?w=1080&auto=format&fit=crop&q=80',
  Rooftop: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?w=1080&auto=format&fit=crop&q=80',
  Resort: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1080&auto=format&fit=crop&q=80',
  'Convention Centre': 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1080&auto=format&fit=crop&q=80',
  Hotel: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1080&auto=format&fit=crop&q=80',
};

export const DEFAULT_VENUE_FALLBACK =
  'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1080&auto=format&fit=crop&q=80';

// Ultimate offline/network-blocked SVG fallback matching VenueVista's forest-green & gold palette
export const INLINE_SVG_PLACEHOLDER =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1F3D32"/>
          <stop offset="100%" stop-color="#142921"/>
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bg)"/>
      <rect x="28" y="28" width="744" height="444" rx="16" fill="none" stroke="#C6A675" stroke-opacity="0.35" stroke-width="2"/>
      <text x="400" y="240" text-anchor="middle" fill="#F7F5F0" font-family="Georgia, serif" font-size="32" font-weight="bold">VenueVista</text>
      <text x="400" y="278" text-anchor="middle" fill="#C6A675" font-family="Arial, sans-serif" font-size="14" letter-spacing="3">CURATED EVENT VENUE</text>
    </svg>`
  );

export function getCategoryFallbackImage(venueType) {
  return CATEGORY_FALLBACK_IMAGES[venueType] || DEFAULT_VENUE_FALLBACK;
}

export function getVenueCoverImage(venue) {
  if (venue?.images && venue.images.length > 0 && venue.images[0]) {
    return venue.images[0];
  }
  return getCategoryFallbackImage(venue?.venueType);
}

/**
 * Safe onError handler for <img> elements.
 * Step 1: swap to the venue category's verified fallback photo.
 * Step 2: if even the remote fallback fails (e.g. offline), swap to inline SVG so no broken icon appears.
 */
export function handleVenueImageError(event, venueType) {
  const img = event.currentTarget;
  const stage = img.dataset.fallbackStage || '0';

  if (stage === '0') {
    img.dataset.fallbackStage = '1';
    const categoryFallback = getCategoryFallbackImage(venueType);
    if (img.src !== categoryFallback) {
      img.src = categoryFallback;
      return;
    }
  }

  if (stage !== '2') {
    img.dataset.fallbackStage = '2';
    img.src = INLINE_SVG_PLACEHOLDER;
  }
}
