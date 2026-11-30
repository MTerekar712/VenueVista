const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  trackEvent,
  getPublicStats,
  getAdminAnalytics,
} = require('../controllers/analyticsController');
const { protect, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

const trackLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many analytics requests. Please slow down.',
  },
});

router.post('/track', trackLimiter, trackEvent);
router.get('/public', getPublicStats);
router.get('/admin', protect, requireAdmin, getAdminAnalytics);

module.exports = router;
