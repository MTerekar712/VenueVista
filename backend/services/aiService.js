/**
 * aiService.js
 * Wraps Google Gemini API calls for the AI Event Planner.
 * Falls back gracefully when GEMINI_API_KEY is missing or the API fails.
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const {
  normalizeSupportedLocation,
  detectUnsupportedLocationInText,
} = require('../utils/mumbaiRegions');

const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

function getClient() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  return new GoogleGenerativeAI(key);
}

/** Parse first JSON block from a Gemini text response */
function parseJSON(text) {
  const match = text.match(/```json\s*([\s\S]*?)```/) || text.match(/(\{[\s\S]*\})/);
  if (!match) throw new Error('No JSON found in Gemini response');
  return JSON.parse(match[1]);
}

/**
 * Extract structured event requirements from free-form user input.
 * @param {string} userInput - raw user description
 * @param {object} structuredFields - pre-filled form fields (may be empty/null)
 * @returns {object} extracted requirements
 */
async function extractEventRequirements(userInput, structuredFields = {}) {
  const client = getClient();
  if (!client) {
    // Fallback: return whatever the structured fields already provide
    return buildFallbackRequirements(structuredFields, userInput);
  }

  const prompt = `
You are an event planning assistant. Extract event requirements from the user's input below.
Merge with any pre-filled structured fields (they take priority over free text).

User input: """${userInput}"""

Pre-filled fields: ${JSON.stringify(structuredFields)}

Respond ONLY with a JSON object in this exact structure (no extra text):
\`\`\`json
{
  "eventType": "<wedding|engagement|corporate|birthday|conference|celebration|other>",
  "location": "<city or area name, e.g. Mumbai>",
  "eventDate": "<ISO date string or null>",
  "guestCount": <number or null>,
  "budget": <total budget in INR as number or null>,
  "venueType": "<banquet_hall|outdoor|rooftop|farmhouse|hotel|resort|other|null>",
  "amenities": ["<amenity1>", "<amenity2>"],
  "additionalPreferences": "<any other requirements as a short string>"
}
\`\`\`
`;

  try {
    const model = client.getGenerativeModel({ model: MODEL_NAME });
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = parseJSON(text);
    return validateExtractedRequirements(parsed, structuredFields);
  } catch (err) {
    console.error('[aiService] extractEventRequirements error:', err.message);
    return buildFallbackRequirements(structuredFields, userInput);
  }
}

/**
 * Generate 1-2 sentence explanation for each recommended venue.
 * @param {Array} venues - real venue objects from MongoDB
 * @param {object} requirements - extracted requirements
 * @returns {object} map of venueId → explanation string
 */
async function generateRecommendationExplanations(venues, requirements) {
  const client = getClient();
  if (!client || !venues.length) return {};

  const venueList = venues.map(v => ({
    id: v._id.toString(),
    name: v.name,
    city: v.city,
    venueType: v.venueType,
    capacityMin: v.capacityMin,
    capacityMax: v.capacityMax,
    startingPrice: v.startingPrice,
    amenities: v.amenities,
    eventTypes: v.eventTypes,
  }));

  const prompt = `
You are an event planning assistant. For each venue below, write a 1-2 sentence personalised explanation for why it matches the user's requirements.
Be specific: mention capacity, budget suitability, amenities, or location as relevant.

User requirements: ${JSON.stringify(requirements)}

Venues: ${JSON.stringify(venueList)}

Respond ONLY with a JSON object mapping venue ID → explanation string:
\`\`\`json
{
  "<venueId>": "<explanation>",
  ...
}
\`\`\`
`;

  try {
    const model = client.getGenerativeModel({ model: MODEL_NAME });
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return parseJSON(text);
  } catch (err) {
    console.error('[aiService] generateRecommendationExplanations error:', err.message);
    return {};
  }
}

/**
 * Ask Gemini for a budget percentage breakdown by category.
 * Returns raw allocations — deterministic amount calculation is done in budgetService.
 */
async function generateBudgetAllocations(eventType, guestCount, totalBudget) {
  const client = getClient();
  if (!client) return null;

  const prompt = `
You are an event budgeting expert in India. Suggest a realistic percentage breakdown of a total event budget of ₹${totalBudget} for a ${eventType} with ${guestCount} guests.

Categories: Venue, Catering, Decoration, Photography, Entertainment, Transportation, Miscellaneous

Rules:
- Percentages must sum to exactly 100.
- Use Indian market rates as reference.
- Adjust by event type (e.g. weddings need more decoration/photography).

Respond ONLY with JSON:
\`\`\`json
{
  "Venue": <percentage as integer>,
  "Catering": <percentage as integer>,
  "Decoration": <percentage as integer>,
  "Photography": <percentage as integer>,
  "Entertainment": <percentage as integer>,
  "Transportation": <percentage as integer>,
  "Miscellaneous": <percentage as integer>
}
\`\`\`
`;

  try {
    const model = client.getGenerativeModel({ model: MODEL_NAME });
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return parseJSON(text);
  } catch (err) {
    console.error('[aiService] generateBudgetAllocations error:', err.message);
    return null;
  }
}

/**
 * Ask Gemini to generate an event planning checklist.
 */
async function generateChecklist(eventType, guestCount, eventDate, location) {
  const client = getClient();
  if (!client) return null;

  const prompt = `
You are an expert event planner. Create a comprehensive event planning checklist for a ${eventType} with ${guestCount} guests${location ? ` in ${location}` : ''}${eventDate ? ` on ${eventDate}` : ''}.

Group tasks by category. For each task, provide a suggestedTimeBeforeEvent (e.g. "6 months before", "1 month before", "1 week before").

Respond ONLY with JSON:
\`\`\`json
[
  {
    "category": "<Venue & Logistics|Catering|Decoration & Design|Guest Management|Photography & Media|Entertainment|Documentation & Legal|Day-Of Coordination>",
    "task": "<task description>",
    "priority": "<high|medium|low>",
    "suggestedTimeBeforeEvent": "<X months/weeks/days before>"
  }
]
\`\`\`

Include 15-20 tasks total.
`;

  try {
    const model = client.getGenerativeModel({ model: MODEL_NAME });
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return parseJSON(text);
  } catch (err) {
    console.error('[aiService] generateChecklist error:', err.message);
    return null;
  }
}

/**
 * Refine existing requirements based on user follow-up message.
 */
async function refineRequirements(existingRequirements, userMessage) {
  const client = getClient();
  if (!client) return existingRequirements;

  const prompt = `
You are an event planning assistant. Update the existing event requirements based on the user's follow-up message.
Only change fields that the user explicitly updates. Keep all other fields the same.

Existing requirements: ${JSON.stringify(existingRequirements)}
User follow-up: """${userMessage}"""

Respond ONLY with the full updated requirements JSON (same schema as input):
\`\`\`json
<updated requirements object>
\`\`\`
`;

  try {
    const model = client.getGenerativeModel({ model: MODEL_NAME });
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const updated = parseJSON(text);
    return validateExtractedRequirements(updated, existingRequirements);
  } catch (err) {
    console.error('[aiService] refineRequirements error:', err.message);
    return existingRequirements;
  }
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function buildFallbackRequirements(structuredFields, userInput) {
  let detectedLocation = structuredFields.location || '';
  if (!detectedLocation && userInput) {
    const supported = normalizeSupportedLocation(userInput);
    if (supported) {
      detectedLocation = supported;
    } else {
      const unsupported = detectUnsupportedLocationInText(userInput);
      if (unsupported) detectedLocation = unsupported;
    }
  }

  return {
    eventType: structuredFields.eventType || 'other',
    location: detectedLocation,
    eventDate: structuredFields.eventDate || null,
    guestCount: structuredFields.guestCount ? Number(structuredFields.guestCount) : null,
    budget: structuredFields.budget ? Number(structuredFields.budget) : null,
    venueType: structuredFields.venueType || null,
    amenities: Array.isArray(structuredFields.amenities) ? structuredFields.amenities : [],
    additionalPreferences: userInput || '',
  };
}

function validateExtractedRequirements(data, fallback = {}) {
  const VALID_EVENT_TYPES = ['wedding', 'engagement', 'corporate', 'birthday', 'conference', 'celebration', 'other'];
  const VALID_VENUE_TYPES = ['banquet_hall', 'outdoor', 'rooftop', 'farmhouse', 'hotel', 'resort', 'other', null];

  return {
    eventType: VALID_EVENT_TYPES.includes(data.eventType) ? data.eventType : (fallback.eventType || 'other'),
    location: typeof data.location === 'string' ? data.location.trim() : (fallback.location || ''),
    eventDate: data.eventDate || fallback.eventDate || null,
    guestCount: typeof data.guestCount === 'number' && data.guestCount > 0
      ? Math.round(data.guestCount)
      : (fallback.guestCount ? Number(fallback.guestCount) : null),
    budget: typeof data.budget === 'number' && data.budget > 0
      ? Math.round(data.budget)
      : (fallback.budget ? Number(fallback.budget) : null),
    venueType: VALID_VENUE_TYPES.includes(data.venueType) ? data.venueType : (fallback.venueType || null),
    amenities: Array.isArray(data.amenities) ? data.amenities.filter(a => typeof a === 'string') : (fallback.amenities || []),
    additionalPreferences: typeof data.additionalPreferences === 'string'
      ? data.additionalPreferences.substring(0, 500)
      : (fallback.additionalPreferences || ''),
  };
}

module.exports = {
  extractEventRequirements,
  generateRecommendationExplanations,
  generateBudgetAllocations,
  generateChecklist,
  refineRequirements,
};
