import api from './api';

// Public customer query submission
export async function submitCustomerQuery(payload) {
  const { data } = await api.post('/queries', payload);
  return data;
}

// Dashboard Overview & Activity
export async function fetchDashboardStats() {
  const { data } = await api.get('/admin/dashboard/stats');
  return data;
}

export async function fetchDashboardCharts() {
  const { data } = await api.get('/admin/dashboard/charts');
  return data;
}

export async function fetchActivityLogs(params = {}) {
  const { data } = await api.get('/admin/activity', { params });
  return data;
}

// Venue Management
export async function fetchAdminVenues(params = {}) {
  const { data } = await api.get('/admin/venues', { params });
  return data;
}

export async function fetchAdminVenueById(id) {
  const { data } = await api.get(`/admin/venues/${id}`);
  return data;
}

export async function createAdminVenue(payload) {
  const { data } = await api.post('/admin/venues', payload);
  return data;
}

export async function updateAdminVenue(id, payload) {
  const { data } = await api.put(`/admin/venues/${id}`, payload);
  return data;
}

export async function toggleAdminVenueStatus(id, status) {
  const { data } = await api.patch(`/admin/venues/${id}/status`, { status });
  return data;
}

export async function deleteAdminVenue(id) {
  const { data } = await api.delete(`/admin/venues/${id}`);
  return data;
}

// Booking Enquiry Management
export async function fetchAdminEnquiries(params = {}) {
  const { data } = await api.get('/admin/enquiries', { params });
  return data;
}

export async function fetchAdminEnquiryById(id) {
  const { data } = await api.get(`/admin/enquiries/${id}`);
  return data;
}

export async function updateAdminEnquiryStatus(id, status) {
  const { data } = await api.patch(`/admin/enquiries/${id}/status`, { status });
  return data;
}

export async function updateAdminEnquiryNotes(id, adminNotes) {
  const { data } = await api.patch(`/admin/enquiries/${id}/notes`, { adminNotes });
  return data;
}

export async function deleteAdminEnquiry(id) {
  const { data } = await api.delete(`/admin/enquiries/${id}`);
  return data;
}

// Customer Query Management
export async function fetchAdminQueries(params = {}) {
  const { data } = await api.get('/admin/queries', { params });
  return data;
}

export async function fetchAdminQueryById(id) {
  const { data } = await api.get(`/admin/queries/${id}`);
  return data;
}

export async function updateAdminQueryStatus(id, status) {
  const { data } = await api.patch(`/admin/queries/${id}/status`, { status });
  return data;
}

export async function updateAdminQueryNotes(id, adminNotes) {
  const { data } = await api.patch(`/admin/queries/${id}/notes`, { adminNotes });
  return data;
}

export async function deleteAdminQuery(id) {
  const { data } = await api.delete(`/admin/queries/${id}`);
  return data;
}

// User Management
export async function fetchAdminUsers(params = {}) {
  const { data } = await api.get('/admin/users', { params });
  return data;
}

export async function fetchAdminUserById(id) {
  const { data } = await api.get(`/admin/users/${id}`);
  return data;
}

export async function toggleAdminUserStatus(id, isActive) {
  const { data } = await api.patch(`/admin/users/${id}/status`, { isActive });
  return data;
}
