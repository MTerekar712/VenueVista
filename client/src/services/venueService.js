import api from './api';

export async function getVenues(params = {}) {
  const response = await api.get('/venues', { params });
  return response.data;
}

export async function getFeaturedVenues() {
  const response = await api.get('/venues/featured');
  return response.data;
}

export async function getVenueById(id) {
  const response = await api.get(`/venues/${id}`);
  return response.data;
}

export async function getVenueGoogleRating(id, refresh = false) {
  const response = await api.get(`/venues/${id}/google-rating`, {
    params: refresh ? { refresh: 'true' } : {},
  });
  return response.data;
}
