const express = require('express');
const rateLimit = require('express-rate-limit');
const { optionalAuth } = require('../middleware/authMiddleware');
const { createCustomerQuery } = require('../controllers/queryController');

const router = express.Router();

const queryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many messages sent. Please try again later.' },
});

router.post('/', queryLimiter, optionalAuth, createCustomerQuery);

module.exports = router;
