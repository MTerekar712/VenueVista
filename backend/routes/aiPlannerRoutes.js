/**
 * aiPlannerRoutes.js
 * Routes for the AI Event Planner feature.
 * Rate-limited: 20 requests per 15 minutes per IP.
 */

const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const {
  planEvent,
  extractRequirements,
  recommendVenues,
  generateBudget,
  generateChecklistHandler,
  refinePlan,
} = require('../controllers/aiPlannerController');

const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many AI requests. Please wait 15 minutes before trying again.',
  },
});

router.use(aiRateLimiter);

router.post('/plan-event', planEvent);
router.post('/extract-requirements', extractRequirements);
router.post('/recommend-venues', recommendVenues);
router.post('/generate-budget', generateBudget);
router.post('/generate-checklist', generateChecklistHandler);
router.post('/refine-plan', refinePlan);

module.exports = router;
