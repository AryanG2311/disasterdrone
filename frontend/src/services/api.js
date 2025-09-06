import axios from 'axios';

// Auto-detect API URL based on environment
const getApiBaseUrl = () => {
  // For production, use current domain with /api
  if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `${window.location.protocol}//${window.location.hostname}:5000/api`;
  }
  // For development, use localhost
  return 'http://localhost:5000/api';
};

const API_BASE_URL = getApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for error handling
api.interceptors.request.use(
  (config) => {
    console.log(`Making API request to: ${config.baseURL}${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// UPDATED: Changed from /incidents/start to /assessment/start
export const startAssessment = async (data) => {
  try {
    const response = await api.post('/assessment/start', data);
    return response.data;
  } catch (error) {
    console.error('Assessment API Error:', error);
    throw error;
  }
};

// Rerun assessment for existing incident
export const rerunAssessment = async (incidentId) => {
  try {
    const response = await api.post(`/assessment/rerun/${incidentId}`);
    return response.data;
  } catch (error) {
    console.error('Rerun Assessment API Error:', error);
    throw error;
  }
};

export const getIncident = async (id) => {
  try {
    const response = await api.get(`/incidents/${id}`);
    return response.data;
  } catch (error) {
    console.error('Get Incident API Error:', error);
    throw error;
  }
};

export const getAllIncidents = async () => {
  try {
    const response = await api.get('/incidents');
    return response.data;
  } catch (error) {
    console.error('Get All Incidents API Error:', error);
    throw error;
  }
};

// Additional helper functions for better error handling
export const checkApiHealth = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('Health Check Error:', error);
    throw error;
  }
};

export default api;
