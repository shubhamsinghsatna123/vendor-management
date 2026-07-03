import axios from 'axios';
import { globalNavigate } from './navigationHelper';

const API = axios.create({
  timeout: 45000, // 45s timeout to allow for LLM resume parsing/generation latency
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add access token to headers of outgoing requests
API.interceptors.request.use(
  (config) => {
    // Port 9000 is our centralized API Gateway (loaded from env)
    const baseURL = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:9000';

    // Prepend host URL if not already an absolute path
    if (!/^https?:\/\//i.test(config.url)) {
      config.url = baseURL + config.url;
    }

    const token = sessionStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle responses, automatic token refresh, and global error routing
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Check network errors or timeouts
    if (!error.response) {
      console.error('Network/Server failure or request timeout:', error.message);
      return Promise.reject(new Error('VMS network connection timed out or services are offline.'));
    }

    const status = error.response.status;

    // Handle 401 Unauthorized (Automatic token refresh lifecycle)
    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = sessionStorage.getItem('refreshToken');
      
      if (refreshToken) {
        try {
          // Call refresh token endpoint through the API Gateway
          const gatewayUrl = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:9000';
          const response = await axios.post(`${gatewayUrl}/api/auth/refresh`, {
            refreshToken: refreshToken,
          });
          
          const { accessToken, refreshToken: newRefreshToken } = response.data;
          
          sessionStorage.setItem('accessToken', accessToken);
          sessionStorage.setItem('refreshToken', newRefreshToken);
          
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return API(originalRequest);
        } catch (refreshError) {
          console.error("Refresh token expired or invalid. Logging user out...", refreshError);
          sessionStorage.removeItem('accessToken');
          sessionStorage.removeItem('refreshToken');
          sessionStorage.removeItem('user');
          globalNavigate('/login?expired=true');
          return Promise.reject(refreshError);
        }
      }
    }

    // Surface 403 Forbidden to the calling page/route guard. Do not globally redirect:
    // a single forbidden API widget should not eject an otherwise authorized route.
    if (status === 403) {
      console.warn('Forbidden access attempt to route:', originalRequest.url);
    }

    return Promise.reject(error);
  }
);

export default API;
