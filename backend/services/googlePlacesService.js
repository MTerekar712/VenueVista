const Venue = require('../models/Venue');

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours cache for Google Places data

function isCacheFresh(updatedAt) {
  if (!updatedAt) return false;
  return Date.now() - new Date(updatedAt).getTime() < CACHE_TTL_MS;
}

function getPlacesApiKey() {
  return process.env.GOOGLE_PLACES_API_KEY?.trim() || '';
}

/**
 * Fetch Place Details using Google Places API (New v1) with minimal field mask.
 */
async function fetchPlaceDetailsById(placeId, apiKey) {
  const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: {
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'id,rating,userRatingCount,googleMapsUri',
    },
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Google Places API error (${res.status}): ${errText.slice(0, 160)}`);
  }

  return res.json();
}

/**
 * Resolve a venue by name + location via Google Places Text Search (New v1)
 * using minimal field mask so we only fetch id, rating, userRatingCount, googleMapsUri.
 */
async function searchPlaceForVenue(venue, apiKey) {
  const textQuery = `${venue.name}, ${venue.location}, ${venue.city || 'Mumbai'}, India`;
  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'places.id,places.rating,places.userRatingCount,places.googleMapsUri',
    },
    body: JSON.stringify({
      textQuery,
      maxResultCount: 1,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Google Places Search error (${res.status}): ${errText.slice(0, 160)}`);
  }

  const data = await res.json();
  return data.places?.[0] || null;
}

/**
 * Retrieve genuine Google rating & review count for a venue, using 24-hour DB cache.
 * Never fabricates ratings: returns available: false when API key is absent or no rating exists.
 */
async function getOrRefreshGoogleRating(venue, { forceRefresh = false } = {}) {
  if (!venue) {
    return { available: false, reason: 'Venue not found' };
  }

  const hasCachedRating =
    typeof venue.googleRating === 'number' &&
    venue.googleRating > 0 &&
    isCacheFresh(venue.googleRatingUpdatedAt);

  if (!forceRefresh && hasCachedRating) {
    return {
      available: true,
      cached: true,
      googlePlaceId: venue.googlePlaceId || null,
      googleRating: venue.googleRating,
      googleReviewCount: venue.googleReviewCount ?? null,
      googleMapsUri: venue.googleMapsUri || null,
      googleRatingUpdatedAt: venue.googleRatingUpdatedAt,
    };
  }

  const apiKey = getPlacesApiKey();
  if (!apiKey) {
    // Return cached rating if it exists even if stale, otherwise cleanly report unavailable
    if (typeof venue.googleRating === 'number' && venue.googleRating > 0) {
      return {
        available: true,
        cached: true,
        googlePlaceId: venue.googlePlaceId || null,
        googleRating: venue.googleRating,
        googleReviewCount: venue.googleReviewCount ?? null,
        googleMapsUri: venue.googleMapsUri || null,
        googleRatingUpdatedAt: venue.googleRatingUpdatedAt,
      };
    }
    return {
      available: false,
      reason: 'GOOGLE_PLACES_API_KEY not configured',
    };
  }

  try {
    let placeData = null;
    if (venue.googlePlaceId) {
      placeData = await fetchPlaceDetailsById(venue.googlePlaceId, apiKey);
    } else {
      placeData = await searchPlaceForVenue(venue, apiKey);
    }

    if (!placeData || typeof placeData.rating !== 'number') {
      return {
        available: false,
        reason: 'No Google rating found for this venue',
      };
    }

    const updatedFields = {
      googlePlaceId: placeData.id || venue.googlePlaceId || null,
      googleRating: Math.round(placeData.rating * 10) / 10,
      googleReviewCount: typeof placeData.userRatingCount === 'number' ? placeData.userRatingCount : null,
      googleMapsUri: placeData.googleMapsUri || venue.googleMapsUri || null,
      googleRatingUpdatedAt: new Date(),
    };

    await Venue.findByIdAndUpdate(venue._id, { $set: updatedFields });

    return {
      available: true,
      cached: false,
      ...updatedFields,
    };
  } catch (err) {
    // Graceful fallback to stale cached rating if API call fails
    if (typeof venue.googleRating === 'number' && venue.googleRating > 0) {
      return {
        available: true,
        cached: true,
        googlePlaceId: venue.googlePlaceId || null,
        googleRating: venue.googleRating,
        googleReviewCount: venue.googleReviewCount ?? null,
        googleMapsUri: venue.googleMapsUri || null,
        googleRatingUpdatedAt: venue.googleRatingUpdatedAt,
      };
    }
    return {
      available: false,
      reason: err.message || 'Unable to fetch Google rating',
    };
  }
}

module.exports = {
  getOrRefreshGoogleRating,
  isCacheFresh,
};
