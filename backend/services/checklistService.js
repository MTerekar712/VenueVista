/**
 * checklistService.js
 * Builds a structured event planning checklist.
 * Uses AI-generated tasks when available; falls back to static templates.
 */

const STATIC_CHECKLISTS = {
  wedding: [
    { category: 'Venue & Logistics', task: 'Visit and shortlist venue options', priority: 'high', suggestedTimeBeforeEvent: '12 months before' },
    { category: 'Venue & Logistics', task: 'Confirm and book the venue', priority: 'high', suggestedTimeBeforeEvent: '10 months before' },
    { category: 'Venue & Logistics', task: 'Book accommodation for outstation guests', priority: 'medium', suggestedTimeBeforeEvent: '6 months before' },
    { category: 'Catering', task: 'Finalise caterer and menu tasting', priority: 'high', suggestedTimeBeforeEvent: '8 months before' },
    { category: 'Catering', task: 'Confirm headcount and confirm menu', priority: 'high', suggestedTimeBeforeEvent: '1 month before' },
    { category: 'Decoration & Design', task: 'Choose theme, colour palette and mood board', priority: 'high', suggestedTimeBeforeEvent: '8 months before' },
    { category: 'Decoration & Design', task: 'Book florist and decorator', priority: 'high', suggestedTimeBeforeEvent: '6 months before' },
    { category: 'Photography & Media', task: 'Book photographer and videographer', priority: 'high', suggestedTimeBeforeEvent: '10 months before' },
    { category: 'Photography & Media', task: 'Plan pre-wedding shoot', priority: 'medium', suggestedTimeBeforeEvent: '3 months before' },
    { category: 'Guest Management', task: 'Prepare and send invitations', priority: 'high', suggestedTimeBeforeEvent: '3 months before' },
    { category: 'Guest Management', task: 'Collect RSVPs and confirm guest list', priority: 'high', suggestedTimeBeforeEvent: '1 month before' },
    { category: 'Entertainment', task: 'Book DJ / live band / mehendi artist', priority: 'medium', suggestedTimeBeforeEvent: '6 months before' },
    { category: 'Documentation & Legal', task: 'Apply for marriage registration', priority: 'high', suggestedTimeBeforeEvent: '2 months before' },
    { category: 'Day-Of Coordination', task: 'Create a detailed day-of timeline', priority: 'high', suggestedTimeBeforeEvent: '2 weeks before' },
    { category: 'Day-Of Coordination', task: 'Confirm vendor arrival times', priority: 'high', suggestedTimeBeforeEvent: '1 week before' },
  ],
  corporate: [
    { category: 'Venue & Logistics', task: 'Define event objectives and audience', priority: 'high', suggestedTimeBeforeEvent: '6 months before' },
    { category: 'Venue & Logistics', task: 'Book venue and arrange AV equipment', priority: 'high', suggestedTimeBeforeEvent: '4 months before' },
    { category: 'Venue & Logistics', task: 'Arrange parking and transportation', priority: 'medium', suggestedTimeBeforeEvent: '1 month before' },
    { category: 'Catering', task: 'Confirm meal breaks and dietary requirements', priority: 'medium', suggestedTimeBeforeEvent: '1 month before' },
    { category: 'Guest Management', task: 'Send invitations / event calendar invites', priority: 'high', suggestedTimeBeforeEvent: '2 months before' },
    { category: 'Guest Management', task: 'Collect RSVPs and prepare badges/kits', priority: 'high', suggestedTimeBeforeEvent: '2 weeks before' },
    { category: 'Entertainment', task: 'Confirm speakers and presentation materials', priority: 'high', suggestedTimeBeforeEvent: '1 month before' },
    { category: 'Photography & Media', task: 'Arrange event photographer / livestream', priority: 'medium', suggestedTimeBeforeEvent: '1 month before' },
    { category: 'Documentation & Legal', task: 'Review contracts and insurance', priority: 'high', suggestedTimeBeforeEvent: '2 months before' },
    { category: 'Day-Of Coordination', task: 'Brief all staff and vendors', priority: 'high', suggestedTimeBeforeEvent: '1 week before' },
    { category: 'Day-Of Coordination', task: 'Setup and test AV equipment', priority: 'high', suggestedTimeBeforeEvent: '1 day before' },
  ],
};

// Generic fallback for all event types
const GENERIC_CHECKLIST = [
  { category: 'Venue & Logistics', task: 'Research and shortlist venues', priority: 'high', suggestedTimeBeforeEvent: '6 months before' },
  { category: 'Venue & Logistics', task: 'Book the venue and confirm dates', priority: 'high', suggestedTimeBeforeEvent: '5 months before' },
  { category: 'Catering', task: 'Finalise caterer, menu and service style', priority: 'high', suggestedTimeBeforeEvent: '4 months before' },
  { category: 'Decoration & Design', task: 'Plan theme and book decorator', priority: 'high', suggestedTimeBeforeEvent: '4 months before' },
  { category: 'Photography & Media', task: 'Book photographer and/or videographer', priority: 'medium', suggestedTimeBeforeEvent: '3 months before' },
  { category: 'Guest Management', task: 'Finalise guest list', priority: 'high', suggestedTimeBeforeEvent: '3 months before' },
  { category: 'Guest Management', task: 'Send invitations', priority: 'high', suggestedTimeBeforeEvent: '2 months before' },
  { category: 'Guest Management', task: 'Follow up RSVPs', priority: 'high', suggestedTimeBeforeEvent: '3 weeks before' },
  { category: 'Entertainment', task: 'Book entertainment / DJ / performers', priority: 'medium', suggestedTimeBeforeEvent: '3 months before' },
  { category: 'Documentation & Legal', task: 'Review vendor contracts', priority: 'medium', suggestedTimeBeforeEvent: '2 months before' },
  { category: 'Day-Of Coordination', task: 'Create day-of schedule and brief vendors', priority: 'high', suggestedTimeBeforeEvent: '1 week before' },
  { category: 'Day-Of Coordination', task: 'Confirm all final headcounts', priority: 'high', suggestedTimeBeforeEvent: '3 days before' },
];

/**
 * Build a structured checklist from AI tasks or static template.
 * @param {string} eventType
 * @param {number|null} guestCount
 * @param {string|null} eventDate
 * @param {Array|null} aiTasks - from Gemini (may be null)
 * @returns {Array} checklist items
 */
function generateChecklist(eventType, guestCount, eventDate, aiTasks) {
  let tasks;

  if (aiTasks && Array.isArray(aiTasks) && aiTasks.length >= 5) {
    tasks = aiTasks;
  } else {
    // Use static template
    tasks = STATIC_CHECKLISTS[eventType] || GENERIC_CHECKLIST;
  }

  // Normalise and add required fields
  return tasks.map((t, idx) => ({
    id: `task-${idx + 1}`,
    category: t.category || 'General',
    task: t.task || '',
    priority: ['high', 'medium', 'low'].includes(t.priority) ? t.priority : 'medium',
    suggestedTimeBeforeEvent: t.suggestedTimeBeforeEvent || '',
    completed: false,
  }));
}

module.exports = { generateChecklist };
