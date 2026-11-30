const Venue = require('../models/Venue');
const { getOrRefreshGoogleRating } = require('../services/googlePlacesService');

/**
 * Calculate great-circle distance in kilometres using the Haversine formula.
 * Returns distance rounded to 1 decimal place.
 */
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const EARTH_RADIUS_KM = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c * 10) / 10;
}

const getVenues = async (req, res, next) => {
  try {
    const filter = { status: { $ne: 'inactive' } };

    const hasLat = req.query.lat !== undefined && req.query.lat !== '';
    const hasLng = req.query.lng !== undefined && req.query.lng !== '';
    let userLat = null;
    let userLng = null;
    let radiusKm = null;

    if (hasLat !== hasLng) {
      return res.status(400).json({
        success: false,
        message: 'Both latitude and longitude are required for nearby search.',
      });
    }

    if (hasLat && hasLng) {
      userLat = Number(req.query.lat);
      userLng = Number(req.query.lng);
      if (
        !Number.isFinite(userLat) ||
        !Number.isFinite(userLng) ||
        userLat < -90 ||
        userLat > 90 ||
        userLng < -180 ||
        userLng > 180
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid latitude or longitude coordinates.',
        });
      }
    }

    if (req.query.radius !== undefined && req.query.radius !== '') {
      radiusKm = Number(req.query.radius);
      if (!Number.isFinite(radiusKm) || radiusKm <= 0 || radiusKm > 500) {
        return res.status(400).json({
          success: false,
          message: 'Radius must be a valid number between 1 and 500 km.',
        });
      }
    }

    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search.trim(), 'i');
      filter.$or = [
        { name: searchRegex },
        { location: searchRegex },
        { city: searchRegex },
        { venueType: searchRegex },
      ];
    }

    if (req.query.location) {
      filter.location = { $regex: req.query.location, $options: 'i' };
    }

    if (req.query.eventType) {
      filter.eventTypes = { $in: [req.query.eventType] };
    }

    if (req.query.venueType) {
      filter.venueType = req.query.venueType;
    }

    if (req.query.minCapacity || req.query.maxCapacity) {
      if (req.query.minCapacity) {
        filter.capacityMax = { $gte: Number(req.query.minCapacity) };
      }
      if (req.query.maxCapacity) {
        filter.capacityMin = { ...filter.capacityMin, $lte: Number(req.query.maxCapacity) };
      }
    }

    if (req.query.maxBudget) {
      filter.startingPrice = { $lte: Number(req.query.maxBudget) };
    }

    let sortOption = {};
    switch (req.query.sort) {
      case 'price_asc':
        sortOption = { startingPrice: 1 };
        break;
      case 'price_desc':
        sortOption = { startingPrice: -1 };
        break;
      case 'rating_desc':
        sortOption = { rating: -1 };
        break;
      case 'rating_asc':
        sortOption = { rating: 1 };
        break;
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    let venues = await Venue.find(filter).sort(sortOption).lean();

    if (userLat !== null && userLng !== null) {
      venues = venues.map((venue) => {
        const hasCoords =
          typeof venue.latitude === 'number' &&
          typeof venue.longitude === 'number' &&
          Number.isFinite(venue.latitude) &&
          Number.isFinite(venue.longitude);

        return {
          ...venue,
          distanceKm: hasCoords
            ? calculateDistanceKm(userLat, userLng, venue.latitude, venue.longitude)
            : null,
        };
      });

      if (radiusKm !== null) {
        venues = venues.filter((v) => v.distanceKm !== null && v.distanceKm <= radiusKm);
      }

      if (req.query.sort === 'distance' || !req.query.sort) {
        venues.sort((a, b) => {
          if (a.distanceKm === null && b.distanceKm === null) return 0;
          if (a.distanceKm === null) return 1;
          if (b.distanceKm === null) return -1;
          return a.distanceKm - b.distanceKm;
        });
      }
    }

    const count = venues.length;

    res.status(200).json({
      success: true,
      count,
      data: venues,
    });
  } catch (error) {
    next(error);
  }
};

const getFeaturedVenues = async (req, res, next) => {
  try {
    // Try featured active venues first
    let venues = await Venue.find({ featured: true, status: { $ne: 'inactive' } }).limit(6).sort({ rating: -1 });

    // Fallback: if no featured venues exist in DB, return top-rated active venues
    if (!venues || venues.length === 0) {
      venues = await Venue.find({ status: { $ne: 'inactive' } }).limit(6).sort({ rating: -1 });
    }

    res.status(200).json({
      success: true,
      count: venues.length,
      data: venues,
    });
  } catch (error) {
    next(error);
  }
};

const getVenueById = async (req, res, next) => {
  try {
    const venue = await Venue.findOne({ _id: req.params.id, status: { $ne: 'inactive' } });

    if (!venue) {
      return res.status(404).json({
        success: false,
        message: 'Venue not found',
      });
    }

    res.status(200).json({
      success: true,
      data: venue,
    });
  } catch (error) {
    next(error);
  }
};

const getVenueBySlug = async (req, res, next) => {
  try {
    const venue = await Venue.findOne({ slug: req.params.slug, status: { $ne: 'inactive' } });

    if (!venue) {
      return res.status(404).json({
        success: false,
        message: 'Venue not found',
      });
    }

    res.status(200).json({
      success: true,
      data: venue,
    });
  } catch (error) {
    next(error);
  }
};

const getVenueGoogleRating = async (req, res, next) => {
  try {
    const venue = await Venue.findOne({ _id: req.params.id, status: { $ne: 'inactive' } });
    if (!venue) {
      return res.status(404).json({
        success: false,
        message: 'Venue not found',
      });
    }

    const forceRefresh = req.query.refresh === 'true';
    const ratingResult = await getOrRefreshGoogleRating(venue, { forceRefresh });

    return res.status(200).json({
      success: true,
      data: ratingResult,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getVenues,
  getFeaturedVenues,
  getVenueById,
  getVenueBySlug,
  getVenueGoogleRating,
};
