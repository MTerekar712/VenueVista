const express = require('express');
const router = express.Router();
const {
  getVenues,
  getFeaturedVenues,
  getVenueById,
  getVenueBySlug,
} = require('../controllers/venueController');

router.get('/', getVenues);
router.get('/featured', getFeaturedVenues);
router.get('/slug/:slug', getVenueBySlug);
router.get('/:id', getVenueById);

module.exports = router;
