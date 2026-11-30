/**
 * venueRecommendationService.js
 * Scores and ranks MongoDB venues against user event requirements.
 * All scoring is deterministic — no AI is used here.
 */

const Venue = require('../models/Venue');
const { isSupportedLocation, getRegionForArea } = require('../utils/mumbaiRegions');

/**
 * Score a venue against requirements (0-100).
 * @param {object} venue - Mongoose venue document
 * @param {object} req - extracted requirements
 * @returns {{ score: number, matchingCriteria: string[], missingPreferences: string[] }}
 */
function scoreVenue(venue, req) {
  let score = 0;
  const matchingCriteria = [];
  const missingPreferences = [];

  // ── 1. Budget compatibility (30 pts) ─────────────────────────────────────
  if (req.budget && req.budget > 0) {
    if (venue.startingPrice <= req.budget) {
      const ratio = venue.startingPrice / req.budget;
      // Full 30 pts if price is ≤80% of budget, sliding scale otherwise
      const budgetScore = ratio <= 0.8 ? 30 : Math.round(30 * (1 - (ratio - 0.8) / 0.2));
      score += Math.max(0, budgetScore);
      matchingCriteria.push(`Starting price ₹${venue.startingPrice.toLocaleString('en-IN')} fits your budget`);
    } else {
      missingPreferences.push(`Starting price ₹${venue.startingPrice.toLocaleString('en-IN')} exceeds your budget of ₹${req.budget.toLocaleString('en-IN')}`);
    }
  } else {
    score += 15; // No budget constraint — give partial points
  }

  // ── 2. Guest capacity (25 pts) ────────────────────────────────────────────
  if (req.guestCount && req.guestCount > 0) {
    if (venue.capacityMin <= req.guestCount && req.guestCount <= venue.capacityMax) {
      score += 25;
      matchingCriteria.push(`Capacity (${venue.capacityMin}-${venue.capacityMax}) fits your guest count of ${req.guestCount}`);
    } else if (req.guestCount > venue.capacityMax) {
      const overflow = (req.guestCount - venue.capacityMax) / venue.capacityMax;
      if (overflow <= 0.1) {
        score += 10; // Slightly over — still partial
        missingPreferences.push(`Capacity slightly below your guest count`);
      } else {
        missingPreferences.push(`Capacity of ${venue.capacityMax} may be too small for ${req.guestCount} guests`);
      }
    } else {
      score += 20; // Under-capacity is fine (they can fill the space)
      matchingCriteria.push(`Venue can comfortably accommodate your group`);
    }
  } else {
    score += 15;
  }

  // ── 3. Location match (20 pts) ────────────────────────────────────────────
  if (req.location) {
    const loc = req.location.toLowerCase();
    const city = (venue.city || '').toLowerCase();
    const locationField = (venue.location || '').toLowerCase();
    const reqRegion = getRegionForArea(req.location);
    const venueRegion = getRegionForArea(venue.location) || getRegionForArea(venue.city);

    if (locationField.includes(loc) || loc.includes(locationField) || city === loc) {
      score += 20;
      matchingCriteria.push(`Located in ${venue.location}, ${venue.city}`);
    } else if (reqRegion && venueRegion && reqRegion === venueRegion) {
      score += 12;
      matchingCriteria.push(`Located in ${venue.location} (${venueRegion} region)`);
    } else {
      missingPreferences.push(`Venue is in ${venue.location}, ${venue.city}, not ${req.location}`);
    }
  } else {
    score += 10;
  }

  // ── 4. Event type compatibility (15 pts) ─────────────────────────────────
  if (req.eventType) {
    const eventTypeMap = {
      wedding: ['wedding', 'weddings'],
      engagement: ['engagement', 'engagements', 'wedding'],
      corporate: ['corporate', 'conference', 'conferences'],
      birthday: ['birthday', 'birthdays', 'party', 'celebration'],
      conference: ['conference', 'conferences', 'corporate'],
      celebration: ['celebration', 'celebrations', 'birthday', 'party'],
      other: [],
    };
    const aliases = eventTypeMap[req.eventType] || [req.eventType];
    const venueTypes = (venue.eventTypes || []).map(t => t.toLowerCase());
    const matches = aliases.some(alias => venueTypes.some(vt => vt.includes(alias) || alias.includes(vt)));
    if (matches) {
      score += 15;
      matchingCriteria.push(`Hosts ${req.eventType} events`);
    } else {
      missingPreferences.push(`May not specialise in ${req.eventType} events`);
    }
  } else {
    score += 8;
  }

  // ── 5. Venue type match (5 pts) ───────────────────────────────────────────
  if (req.venueType && venue.venueType) {
    const venueTypeAliases = {
      banquet_hall: ['banquet hall'],
      outdoor: ['lawn/farmhouse', 'resort', 'rooftop'],
      farmhouse: ['lawn/farmhouse'],
      rooftop: ['rooftop'],
      hotel: ['hotel'],
      resort: ['resort'],
      convention_centre: ['convention centre'],
      other: [],
    };
    const reqType = req.venueType.toLowerCase();
    const dbType = venue.venueType.toLowerCase();
    const aliases = venueTypeAliases[reqType] || [reqType.replace(/_/g, ' ')];
    if (dbType === reqType || aliases.some(a => dbType.includes(a) || a.includes(dbType))) {
      score += 5;
      matchingCriteria.push(`${venue.venueType} style venue`);
    }
  } else {
    score += 2;
  }

  // ── 6. Amenities match (5 pts) ────────────────────────────────────────────
  if (req.amenities && req.amenities.length > 0) {
    const venueAmenities = (venue.amenities || []).map(a => a.toLowerCase());
    const matched = req.amenities.filter(a =>
      venueAmenities.some(va => va.includes(a.toLowerCase()) || a.toLowerCase().includes(va))
    );
    const missing = req.amenities.filter(a =>
      !venueAmenities.some(va => va.includes(a.toLowerCase()) || a.toLowerCase().includes(va))
    );
    const proportion = req.amenities.length > 0 ? matched.length / req.amenities.length : 1;
    score += Math.round(5 * proportion);
    if (matched.length > 0) matchingCriteria.push(`Offers ${matched.slice(0, 3).join(', ')}`);
    if (missing.length > 0) missingPreferences.push(`May lack: ${missing.slice(0, 2).join(', ')}`);
  } else {
    score += 3;
  }

  return {
    score: Math.min(100, Math.max(0, score)),
    matchingCriteria,
    missingPreferences,
  };
}

/**
 * Assign a badge to the top-scoring venue in each dimension.
 */
function assignBadges(scoredVenues, requirements) {
  if (!scoredVenues.length) return scoredVenues;

  // Best budget match — lowest startingPrice that fits budget
  if (requirements.budget) {
    const inBudget = scoredVenues.filter(v => v.venue.startingPrice <= requirements.budget);
    if (inBudget.length > 0) {
      const best = inBudget.reduce((a, b) => a.venue.startingPrice < b.venue.startingPrice ? a : b);
      best.badge = 'Best Budget Match';
    }
  }

  // Best capacity match — closest capacity to guest count
  if (requirements.guestCount) {
    const withCapacity = scoredVenues.filter(v => !v.badge);
    if (withCapacity.length > 0) {
      const best = withCapacity.reduce((a, b) => {
        const aDiff = Math.abs(a.venue.capacityMax - requirements.guestCount);
        const bDiff = Math.abs(b.venue.capacityMax - requirements.guestCount);
        return aDiff < bDiff ? a : b;
      });
      best.badge = 'Best Capacity Match';
    }
  }

  // Best amenities match
  if (requirements.amenities && requirements.amenities.length > 0) {
    const remaining = scoredVenues.filter(v => !v.badge);
    if (remaining.length > 0) {
      const best = remaining.reduce((a, b) => {
        const countMatch = (v) => (requirements.amenities || []).filter(a =>
          (v.venue.amenities || []).map(va => va.toLowerCase()).some(va => va.includes(a.toLowerCase()))
        ).length;
        return countMatch(a) >= countMatch(b) ? a : b;
      });
      best.badge = 'Best Amenities Match';
    }
  }

  // Top rated among remaining
  const unBadged = scoredVenues.filter(v => !v.badge);
  if (unBadged.length > 0) {
    const topRated = unBadged.reduce((a, b) => (a.venue.rating || 0) >= (b.venue.rating || 0) ? a : b);
    topRated.badge = 'Top Rated';
  }

  return scoredVenues;
}

/**
 * Query MongoDB for matching venues, score them, return top 6.
 */
async function getMatchingVenues(requirements) {
  try {
    // Build a relaxed MongoDB query — we score everything ourselves
    const query = {};

    if (requirements.location) {
      const loc = requirements.location.trim();
      query.$or = [
        { city: { $regex: loc, $options: 'i' } },
        { location: { $regex: loc, $options: 'i' } },
      ];
    }

    if (requirements.budget && requirements.budget > 0) {
      // Allow venues up to 2× budget so we can at least show options
      query.startingPrice = { $lte: requirements.budget * 2 };
    }

    if (requirements.guestCount && requirements.guestCount > 0) {
      // Allow venues that can hold at least 50% of guest count
      query.capacityMax = { $gte: Math.round(requirements.guestCount * 0.5) };
    }

    let venues = await Venue.find(query).lean();

    // Restrict AI recommendations strictly to venues inside Mumbai, Navi Mumbai, and Thane
    venues = venues.filter((v) => isSupportedLocation(v.location));

    // If too few results, relax the query (while keeping Mumbai/Navi Mumbai/Thane restriction)
    if (venues.length < 3) {
      const allVenues = await Venue.find({}).lean();
      venues = allVenues.filter((v) => isSupportedLocation(v.location));
    }

    // Score all venues
    const scored = venues.map(venue => {
      const { score, matchingCriteria, missingPreferences } = scoreVenue(venue, requirements);
      return { venue, score, matchingCriteria, missingPreferences, badge: null };
    });

    // Sort descending by score
    scored.sort((a, b) => b.score - a.score);

    // Take top 6
    const top6 = scored.slice(0, 6);

    // Assign badges
    assignBadges(top6, requirements);

    return top6;
  } catch (err) {
    console.error('[venueRecommendationService] error:', err.message);
    return [];
  }
}

module.exports = { scoreVenue, getMatchingVenues };
