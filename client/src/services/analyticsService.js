import api from './api';

const VISITOR_STORAGE_KEY = 'vv_visitor_id';
const SESSION_STORAGE_KEY = 'vv_session_id';
const VISIT_RECORDED_KEY = 'vv_visit_recorded';

function generateId(prefix) {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getAnonymousIds() {
  try {
    let visitorId = localStorage.getItem(VISITOR_STORAGE_KEY);
    if (!visitorId) {
      visitorId = generateId('v');
      localStorage.setItem(VISITOR_STORAGE_KEY, visitorId);
    }

    let sessionId = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!sessionId) {
      sessionId = generateId('s');
      sessionStorage.setItem(SESSION_STORAGE_KEY, sessionId);
    }

    return { visitorId, sessionId };
  } catch {
    return { visitorId: 'anon', sessionId: `s_${Date.now().toString(36)}` };
  }
}

let lastTrackedKey = '';
let lastTrackedTime = 0;

/**
 * Record a pageview (and a session visit once per browser session).
 * Deduplicates React StrictMode double-renders cleanly on the client too.
 */
export async function trackPageView({ path, venueId = null, venueName = null }) {
  const { visitorId, sessionId } = getAnonymousIds();
  const normalizedPath = (path || '/').split('?')[0];
  const now = Date.now();
  const dedupKey = `${sessionId}:${normalizedPath}:${venueId || ''}`;

  if (dedupKey === lastTrackedKey && now - lastTrackedTime < 4000) {
    return;
  }
  lastTrackedKey = dedupKey;
  lastTrackedTime = now;

  try {
    const visitAlreadySent = sessionStorage.getItem(VISIT_RECORDED_KEY);
    if (!visitAlreadySent) {
      sessionStorage.setItem(VISIT_RECORDED_KEY, '1');
      await api.post('/analytics/track', {
        type: 'visit',
        path: normalizedPath,
        sessionId,
        visitorId,
      });
    }

    await api.post('/analytics/track', {
      type: venueId ? 'venue_view' : 'pageview',
      path: normalizedPath,
      venueId,
      venueName,
      sessionId,
      visitorId,
    });
  } catch {
    // Analytics must never interrupt user experience
  }
}

export async function getPublicStats() {
  const res = await api.get('/analytics/public');
  return res.data;
}

export async function getAdminAnalytics() {
  const res = await api.get('/analytics/admin');
  return res.data;
}
