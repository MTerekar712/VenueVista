import api from './api';

export async function registerUser(payload) {
  const res = await api.post('/auth/register', payload);
  return res.data;
}

export async function loginUser(payload) {
  const res = await api.post('/auth/login', payload);
  return res.data;
}

export async function googleAuthUser(credential) {
  const res = await api.post('/auth/google', { credential });
  return res.data;
}

export async function linkGoogleAccount(credential) {
  const res = await api.post('/auth/link-google', { credential });
  return res.data;
}

export async function setAccountPassword(password) {
  const res = await api.post('/auth/set-password', { password });
  return res.data;
}

export async function fetchCurrentUser() {
  const res = await api.get('/auth/me');
  return res.data;
}

export async function logoutUser() {
  const res = await api.post('/auth/logout');
  return res.data;
}

export async function updateUserProfile(payload) {
  const res = await api.put('/auth/profile', payload);
  return res.data;
}

export async function toggleSavedVenueApi(venueId) {
  const res = await api.post(`/auth/saved-venues/${venueId}`);
  return res.data;
}

export async function fetchMyEnquiries() {
  const res = await api.get('/auth/enquiries');
  return res.data;
}

export async function saveAiPlanApi(payload) {
  const res = await api.post('/auth/ai-plans', payload);
  return res.data;
}

export async function deleteAiPlanApi(planId) {
  const res = await api.delete(`/auth/ai-plans/${planId}`);
  return res.data;
}
