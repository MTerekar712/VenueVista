/**
 * aiPlannerController.js
 * Handles all AI Event Planner API endpoints.
 */

const aiService = require('../services/aiService');
const venueRecommendationService = require('../services/venueRecommendationService');
const budgetService = require('../services/budgetService');
const checklistService = require('../services/checklistService');
const {
  isSupportedLocation,
  normalizeSupportedLocation,
  detectUnsupportedLocationInText,
} = require('../utils/mumbaiRegions');

const UNSUPPORTED_LOCATION_MSG =
  'VenueVista AI Event Planner currently supports Mumbai, Navi Mumbai, and Thane only. Please choose a location within these regions.';

function checkUnsupportedLocation(locationValue, rawText = '') {
  if (locationValue && typeof locationValue === 'string' && locationValue.trim()) {
    if (!isSupportedLocation(locationValue)) {
      return locationValue.trim();
    }
  }
  if (rawText && typeof rawText === 'string') {
    const detected = detectUnsupportedLocationInText(rawText);
    if (detected && !isSupportedLocation(rawText)) {
      return detected;
    }
  }
  return null;
}

/** Sanitize text input */
function sanitizeText(text) {
  if (typeof text !== 'string') return '';
  return text.trim().substring(0, 2000).replace(/[<>]/g, '');
}

/**
 * POST /api/ai/plan-event
 * Full pipeline: extract requirements → match venues → AI explanations → budget → checklist
 */
async function planEvent(req, res) {
  try {
    const { userInput = '', structuredFields = {} } = req.body;
    const sanitizedInput = sanitizeText(userInput);

    if (!sanitizedInput && Object.keys(structuredFields).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide event details or fill in the form fields.',
      });
    }

    const preCheckUnsupported = checkUnsupportedLocation(structuredFields.location, sanitizedInput);
    if (preCheckUnsupported) {
      return res.status(400).json({
        success: false,
        code: 'UNSUPPORTED_LOCATION',
        unsupportedLocation: preCheckUnsupported,
        message: UNSUPPORTED_LOCATION_MSG,
      });
    }

    // 1. Extract requirements
    const requirements = await aiService.extractEventRequirements(sanitizedInput, structuredFields);

    const postCheckUnsupported = checkUnsupportedLocation(requirements.location);
    if (postCheckUnsupported) {
      return res.status(400).json({
        success: false,
        code: 'UNSUPPORTED_LOCATION',
        unsupportedLocation: postCheckUnsupported,
        message: UNSUPPORTED_LOCATION_MSG,
      });
    }

    if (requirements.location) {
      requirements.location = normalizeSupportedLocation(requirements.location) || requirements.location;
    }

    // 2. Match venues from MongoDB
    const matchedVenues = await venueRecommendationService.getMatchingVenues(requirements);

    // 3. Generate AI explanations for each venue (non-blocking — use empty map if fails)
    const venueObjects = matchedVenues.map(m => m.venue);
    const explanations = await aiService.generateRecommendationExplanations(venueObjects, requirements);

    // 4. Attach explanations to matched venues
    const recommendedVenues = matchedVenues.map(m => ({
      venue: m.venue,
      score: m.score,
      badge: m.badge,
      matchingCriteria: m.matchingCriteria,
      missingPreferences: m.missingPreferences,
      explanation: explanations[m.venue._id?.toString()] || generateFallbackExplanation(m),
    }));

    // 5. Generate budget plan
    let budgetPlan = null;
    if (requirements.budget && requirements.budget > 0) {
      const aiAllocations = await aiService.generateBudgetAllocations(
        requirements.eventType,
        requirements.guestCount || 100,
        requirements.budget
      );
      budgetPlan = budgetService.generateBudgetPlan(
        requirements.eventType,
        requirements.guestCount || 100,
        requirements.budget,
        aiAllocations
      );
    }

    // 6. Generate checklist
    const aiChecklistTasks = await aiService.generateChecklist(
      requirements.eventType,
      requirements.guestCount,
      requirements.eventDate,
      requirements.location
    );
    const checklist = checklistService.generateChecklist(
      requirements.eventType,
      requirements.guestCount,
      requirements.eventDate,
      aiChecklistTasks
    );

    return res.status(200).json({
      success: true,
      data: {
        requirements,
        recommendedVenues,
        budgetPlan,
        checklist,
        hasGeminiKey: !!process.env.GEMINI_API_KEY,
      },
    });
  } catch (err) {
    console.error('[aiPlannerController] planEvent error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate event plan. Please try again.',
    });
  }
}

/**
 * POST /api/ai/extract-requirements
 * Extract event requirements from user input only.
 */
async function extractRequirements(req, res) {
  try {
    const { userInput = '', structuredFields = {} } = req.body;
    const sanitizedInput = sanitizeText(userInput);

    const preCheckUnsupported = checkUnsupportedLocation(structuredFields.location, sanitizedInput);
    if (preCheckUnsupported) {
      return res.status(400).json({
        success: false,
        code: 'UNSUPPORTED_LOCATION',
        unsupportedLocation: preCheckUnsupported,
        message: UNSUPPORTED_LOCATION_MSG,
      });
    }

    const requirements = await aiService.extractEventRequirements(sanitizedInput, structuredFields);
    const postCheckUnsupported = checkUnsupportedLocation(requirements.location);
    if (postCheckUnsupported) {
      return res.status(400).json({
        success: false,
        code: 'UNSUPPORTED_LOCATION',
        unsupportedLocation: postCheckUnsupported,
        message: UNSUPPORTED_LOCATION_MSG,
      });
    }
    if (requirements.location) {
      requirements.location = normalizeSupportedLocation(requirements.location) || requirements.location;
    }

    return res.status(200).json({ success: true, data: { requirements } });
  } catch (err) {
    console.error('[aiPlannerController] extractRequirements error:', err);
    return res.status(500).json({ success: false, message: 'Failed to extract requirements.' });
  }
}

/**
 * POST /api/ai/recommend-venues
 * Return matched venues for given requirements.
 */
async function recommendVenues(req, res) {
  try {
    const { requirements } = req.body;
    if (!requirements) {
      return res.status(400).json({ success: false, message: 'Requirements object is required.' });
    }
    const unsupported = checkUnsupportedLocation(requirements.location);
    if (unsupported) {
      return res.status(400).json({
        success: false,
        code: 'UNSUPPORTED_LOCATION',
        unsupportedLocation: unsupported,
        message: UNSUPPORTED_LOCATION_MSG,
      });
    }
    const matchedVenues = await venueRecommendationService.getMatchingVenues(requirements);
    return res.status(200).json({ success: true, data: { venues: matchedVenues } });
  } catch (err) {
    console.error('[aiPlannerController] recommendVenues error:', err);
    return res.status(500).json({ success: false, message: 'Failed to recommend venues.' });
  }
}

/**
 * POST /api/ai/generate-budget
 */
async function generateBudget(req, res) {
  try {
    const { eventType, guestCount, totalBudget } = req.body;
    if (!totalBudget || totalBudget <= 0) {
      return res.status(400).json({ success: false, message: 'Total budget is required.' });
    }
    const aiAllocations = await aiService.generateBudgetAllocations(
      eventType || 'other',
      guestCount || 100,
      totalBudget
    );
    const budgetPlan = budgetService.generateBudgetPlan(
      eventType || 'other',
      guestCount || 100,
      totalBudget,
      aiAllocations
    );
    return res.status(200).json({ success: true, data: { budgetPlan } });
  } catch (err) {
    console.error('[aiPlannerController] generateBudget error:', err);
    return res.status(500).json({ success: false, message: 'Failed to generate budget.' });
  }
}

/**
 * POST /api/ai/generate-checklist
 */
async function generateChecklistHandler(req, res) {
  try {
    const { eventType, guestCount, eventDate, location } = req.body;
    const aiTasks = await aiService.generateChecklist(eventType, guestCount, eventDate, location);
    const checklist = checklistService.generateChecklist(eventType, guestCount, eventDate, aiTasks);
    return res.status(200).json({ success: true, data: { checklist } });
  } catch (err) {
    console.error('[aiPlannerController] generateChecklist error:', err);
    return res.status(500).json({ success: false, message: 'Failed to generate checklist.' });
  }
}

/**
 * POST /api/ai/refine-plan
 */
async function refinePlan(req, res) {
  try {
    const { existingRequirements, userMessage } = req.body;
    if (!existingRequirements || !userMessage) {
      return res.status(400).json({ success: false, message: 'existingRequirements and userMessage are required.' });
    }
    const sanitizedMessage = sanitizeText(userMessage);
    const preCheckUnsupported = checkUnsupportedLocation('', sanitizedMessage);
    if (preCheckUnsupported) {
      return res.status(400).json({
        success: false,
        code: 'UNSUPPORTED_LOCATION',
        unsupportedLocation: preCheckUnsupported,
        message: UNSUPPORTED_LOCATION_MSG,
      });
    }

    const updatedRequirements = await aiService.refineRequirements(
      existingRequirements,
      sanitizedMessage
    );

    const postCheckUnsupported = checkUnsupportedLocation(updatedRequirements.location);
    if (postCheckUnsupported) {
      return res.status(400).json({
        success: false,
        code: 'UNSUPPORTED_LOCATION',
        unsupportedLocation: postCheckUnsupported,
        message: UNSUPPORTED_LOCATION_MSG,
      });
    }
    if (updatedRequirements.location) {
      updatedRequirements.location =
        normalizeSupportedLocation(updatedRequirements.location) || updatedRequirements.location;
    }
    const matchedVenues = await venueRecommendationService.getMatchingVenues(updatedRequirements);
    const explanations = await aiService.generateRecommendationExplanations(
      matchedVenues.map(m => m.venue),
      updatedRequirements
    );
    const recommendedVenues = matchedVenues.map(m => ({
      venue: m.venue,
      score: m.score,
      badge: m.badge,
      matchingCriteria: m.matchingCriteria,
      missingPreferences: m.missingPreferences,
      explanation: explanations[m.venue._id?.toString()] || generateFallbackExplanation(m),
    }));

    let budgetPlan = null;
    if (updatedRequirements.budget && updatedRequirements.budget > 0) {
      const aiAllocations = await aiService.generateBudgetAllocations(
        updatedRequirements.eventType,
        updatedRequirements.guestCount || 100,
        updatedRequirements.budget
      );
      budgetPlan = budgetService.generateBudgetPlan(
        updatedRequirements.eventType,
        updatedRequirements.guestCount || 100,
        updatedRequirements.budget,
        aiAllocations
      );
    }

    return res.status(200).json({
      success: true,
      data: {
        requirements: updatedRequirements,
        recommendedVenues,
        ...(budgetPlan ? { budgetPlan } : {}),
      },
    });
  } catch (err) {
    console.error('[aiPlannerController] refinePlan error:', err);
    return res.status(500).json({ success: false, message: 'Failed to refine plan.' });
  }
}

function generateFallbackExplanation(matchedVenue) {
  const { venue, score, matchingCriteria } = matchedVenue;
  if (matchingCriteria && matchingCriteria.length > 0) {
    return `${venue.name} matches your requirements: ${matchingCriteria.slice(0, 2).join(' and ')}.`;
  }
  return `${venue.name} in ${venue.city} is a great option for your event with a ${score}% compatibility score.`;
}

module.exports = {
  planEvent,
  extractRequirements,
  recommendVenues,
  generateBudget,
  generateChecklistHandler,
  refinePlan,
};
