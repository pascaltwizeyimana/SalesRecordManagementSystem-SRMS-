import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['x-auth-token'] = token;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data)
};

export const customerAPI = {
  create: (data) => api.post('/customers', data),
  getAll: () => api.get('/customers'),
  getOne: (customerNumber) => api.get(`/customers/${customerNumber}`)
};

export const productAPI = {
  create: (data) => api.post('/products', data),
  getAll: () => api.get('/products'),
  getOne: (productCode) => api.get(`/products/${productCode}`)
};

export const saleAPI = {
  create: (data) => api.post('/sales', data),
  getAll: () => api.get('/sales'),
  getOne: (invoiceNumber) => api.get(`/sales/${invoiceNumber}`),
  update: (invoiceNumber, data) => api.put(`/sales/${invoiceNumber}`, data),
  delete: (invoiceNumber) => api.delete(`/sales/${invoiceNumber}`)
};

export const reportAPI = {
  sales: (period) => api.get(`/reports/sales/${period}`),
  customers: (period) => api.get(`/reports/customers/${period}`),
  products: (period) => api.get(`/reports/products/${period}`)
};

export default api;
