import api from './api';

export async function submitEnquiry(data) {
  const response = await api.post('/enquiries', data);
  return response.data;
}
