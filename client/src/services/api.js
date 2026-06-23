// ─── AXIOS INSTANCE ───────────────────────────────────────────────────────────
// Instead of writing fetch() everywhere, we create one axios instance with:
// 1. A base URL so we don't repeat http://localhost:5000/api everywhere
// 2. An interceptor that auto-attaches the JWT to every request

import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// REQUEST INTERCEPTOR
// Runs before every outgoing request
// Reads the token from localStorage and adds it to the Authorization header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
