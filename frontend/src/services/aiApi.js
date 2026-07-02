import axios from 'axios';

const aiAPI = axios.create({
  baseURL: 'http://localhost:8084', // FastAPI server base URL
});

// Interceptor to add access token to headers of outgoing requests
aiAPI.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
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
