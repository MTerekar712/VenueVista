/**
 * budgetService.js
 * Generates a deterministic rupee budget plan.
 * Gemini supplies percentages; this module converts them to actual amounts.
 */

const DEFAULT_ALLOCATIONS = {
  wedding:     { Venue: 25, Catering: 35, Decoration: 15, Photography: 10, Entertainment: 5, Transportation: 5, Miscellaneous: 5 },
  engagement:  { Venue: 20, Catering: 30, Decoration: 20, Photography: 15, Entertainment: 5, Transportation: 5, Miscellaneous: 5 },
  corporate:   { Venue: 30, Catering: 25, Decoration: 10, Photography: 5,  Entertainment: 10, Transportation: 10, Miscellaneous: 10 },
  birthday:    { Venue: 20, Catering: 30, Decoration: 20, Photography: 10, Entertainment: 10, Transportation: 5, Miscellaneous: 5 },
  conference:  { Venue: 35, Catering: 20, Decoration: 5,  Photography: 5,  Entertainment: 5,  Transportation: 15, Miscellaneous: 15 },
  celebration: { Venue: 20, Catering: 30, Decoration: 20, Photography: 10, Entertainment: 10, Transportation: 5, Miscellaneous: 5 },
  other:       { Venue: 25, Catering: 30, Decoration: 15, Photography: 10, Entertainment: 10, Transportation: 5, Miscellaneous: 5 },
};

const CATEGORY_DESCRIPTIONS = {
  Venue:         'Venue rental, booking fees, and security deposit',
  Catering:      'Food, beverages, service staff, and kitchen logistics',
  Decoration:    'Floral arrangements, lighting, props, and theme décor',
  Photography:   'Photography, videography, editing, and delivery',
  Entertainment: 'Music, DJ, performers, and AV equipment',
  Transportation: 'Guest transport, shuttle service, and logistics',
  Miscellaneous: 'Stationery, gifts, contingency, and miscellaneous costs',
};

/**
 * Normalize percentages so they sum to exactly 100.
 */
function normalizePercentages(allocs) {
  const keys = Object.keys(CATEGORY_DESCRIPTIONS);
  const normalized = {};
  let total = 0;

  keys.forEach(k => {
    const val = typeof allocs[k] === 'number' && allocs[k] >= 0 ? allocs[k] : 0;
    normalized[k] = val;
    total += val;
  });

  if (total === 0) return null; // Invalid — will use default

  // Scale to 100
  keys.forEach(k => {
    normalized[k] = Math.round((normalized[k] / total) * 100);
  });

  // Fix rounding drift on largest category
  const roundingDiff = 100 - Object.values(normalized).reduce((a, b) => a + b, 0);
  const largestKey = keys.reduce((a, b) => normalized[a] >= normalized[b] ? a : b);
  normalized[largestKey] += roundingDiff;

  return normalized;
}

/**
 * Generate a full budget plan.
 * @param {string} eventType
 * @param {number} guestCount
 * @param {number} totalBudget - in INR
 * @param {object|null} aiAllocations - Gemini percentage suggestions (may be null)
 * @returns {object} { categories: Array, totalBudget, perPersonCost }
 */
function generateBudgetPlan(eventType, guestCount, totalBudget, aiAllocations) {
  const defaultAllocs = DEFAULT_ALLOCATIONS[eventType] || DEFAULT_ALLOCATIONS.other;

  let percentages;
  if (aiAllocations) {
    const normalized = normalizePercentages(aiAllocations);
    percentages = normalized || defaultAllocs;
  } else {
    percentages = defaultAllocs;
  }

  const categories = Object.keys(CATEGORY_DESCRIPTIONS).map(category => {
    const percentage = percentages[category] || 0;
    const estimatedAmount = Math.round((percentage / 100) * totalBudget);
    return {
      category,
      percentage,
      estimatedAmount,
      description: CATEGORY_DESCRIPTIONS[category],
    };
  });

  // Ensure amounts sum exactly to totalBudget
  const sumAmounts = categories.reduce((s, c) => s + c.estimatedAmount, 0);
  const drift = totalBudget - sumAmounts;
  if (drift !== 0 && categories.length > 0) {
    categories[0].estimatedAmount += drift;
  }

  return {
    categories,
    totalBudget,
    perPersonCost: guestCount > 0 ? Math.round(totalBudget / guestCount) : null,
    isAiGenerated: !!aiAllocations,
  };
}

module.exports = { generateBudgetPlan };
