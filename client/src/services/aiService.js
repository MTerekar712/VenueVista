/**
 * aiService.js (frontend)
 * API calls for the AI Event Planner.
 */
import api from './api';

/** Full planning pipeline — returns venues, budget, checklist */
export async function planEvent(payload) {
  const response = await api.post('/ai/plan-event', payload);
  return response.data;
}

/** Extract event requirements from text/structured fields */
export async function extractRequirements(payload) {
  const response = await api.post('/ai/extract-requirements', payload);
  return response.data;
}

/** Refine an existing plan based on follow-up message */
export async function refinePlan(payload) {
  const response = await api.post('/ai/refine-plan', payload);
  return response.data;
}

/** Generate budget plan */
export async function generateBudget(payload) {
  const response = await api.post('/ai/generate-budget', payload);
  return response.data;
}
