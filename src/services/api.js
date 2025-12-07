import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://aerchain-backend-rynt.onrender.com/api';

console.log('API Base URL:', API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 30000 // 30 second timeout
});

// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for debugging
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.status, error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// RFP APIs
export const rfpAPI = {
  create: (naturalLanguageInput) => api.post('/rfps', { naturalLanguageInput }),
  getAll: () => api.get('/rfps'),
  getById: (id) => api.get(`/rfps/${id}`),
  update: (id, data) => api.put(`/rfps/${id}`, data),
  delete: (id) => api.delete(`/rfps/${id}`),
  selectVendors: (id, vendorIds) => api.post(`/rfps/${id}/vendors`, { vendorIds }),
  send: (id) => api.post(`/rfps/${id}/send`),
  getProposals: (id) => api.get(`/rfps/${id}/proposals`),
  compare: (id) => api.get(`/rfps/${id}/compare`)
};

// Vendor APIs
export const vendorAPI = {
  create: (data) => api.post('/vendors', data),
  bulkCreate: (vendors) => api.post('/vendors/bulk', { vendors }),
  getAll: (params) => api.get('/vendors', { params }),
  getById: (id) => api.get(`/vendors/${id}`),
  update: (id, data) => api.put(`/vendors/${id}`, data),
  delete: (id) => api.delete(`/vendors/${id}`)
};

// Proposal APIs
export const proposalAPI = {
  create: (data) => api.post('/proposals', data),
  simulate: (rfpId, vendorId, proposalText) => 
    api.post('/proposals/simulate', { rfpId, vendorId, proposalText }),
  checkEmails: (rfpId) => api.post('/proposals/check-emails', { rfpId }),
  getAll: (params) => api.get('/proposals', { params }),
  getById: (id) => api.get(`/proposals/${id}`),
  parse: (id) => api.post(`/proposals/${id}/parse`),
  update: (id, data) => api.put(`/proposals/${id}`, data),
  delete: (id) => api.delete(`/proposals/${id}`)
};

// Health check
export const healthCheck = () => api.get('/health');

export default api;

