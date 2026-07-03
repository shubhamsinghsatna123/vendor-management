import axios from 'axios';

const aiAPI = axios.create({
  baseURL: import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:9000', // API Gateway URL
});

// Interceptor to add access token to headers of outgoing requests
aiAPI.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default aiAPI;
