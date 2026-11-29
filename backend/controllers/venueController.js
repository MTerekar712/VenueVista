const Venue = require('../models/Venue');

const getVenues = async (req, res, next) => {
  try {
    const filter = {};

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

    const venues = await Venue.find(filter).sort(sortOption);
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
    // Try featured venues first
    let venues = await Venue.find({ featured: true }).limit(6).sort({ rating: -1 });

    // Fallback: if no featured venues exist in DB, return top-rated venues
    if (!venues || venues.length === 0) {
      venues = await Venue.find({}).limit(6).sort({ rating: -1 });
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
    const venue = await Venue.findById(req.params.id);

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
    const venue = await Venue.findOne({ slug: req.params.slug });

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

module.exports = {
  getVenues,
  getFeaturedVenues,
  getVenueById,
  getVenueBySlug,
};
