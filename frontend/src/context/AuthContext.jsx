import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../services/api';

const AuthContext = createContext(null);

const normalizeRole = (role) => {
  if (!role || typeof role !== 'string') return null;
  return role.trim().toUpperCase().replace(/^ROLE_/, '');
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load persisted session on component mount
    const storedUser = sessionStorage.getItem('user');
    const token = sessionStorage.getItem('accessToken');
    if (storedUser && token) {
      const parsedUser = JSON.parse(storedUser);
      setUser({ ...parsedUser, role: normalizeRole(parsedUser.role) });
    }
    setLoading(false);
  }, []);

  const login = async (usernameOrEmail, password) => {
    const response = await API.post('/api/auth/login', { usernameOrEmail, password });
    const { accessToken, refreshToken, id, username, email, role } = response.data;
    
    const userData = { id, username, email, role: normalizeRole(role) };
    setUser(userData);
    sessionStorage.setItem('accessToken', accessToken);
    sessionStorage.setItem('refreshToken', refreshToken);
    sessionStorage.setItem('user', JSON.stringify(userData));
    return userData;
  };

  const register = async (username, email, password, role) => {
    const response = await API.post('/api/auth/users', { username, email, password, role });
    return response.data;
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('refreshToken');
    sessionStorage.removeItem('user');
  };

  // Inactivity idle timeout (15 minutes of user inactivity logs user out automatically)
  useEffect(() => {
    if (!user) return;

    let timeoutId;
    const idleTimeout = 15 * 60 * 1000; // 15 mins

    const resetTimer = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        console.warn("User has been inactive for 15 minutes. Automatically logging out...");
        logout();
      }, idleTimeout);
    };

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => document.addEventListener(event, resetTimer));

    resetTimer();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      events.forEach(event => document.removeEventListener(event, resetTimer));
    };
  }, [user]);

  const forgotPassword = async (email) => {
    const response = await API.post('/api/auth/forgot-password', { email });
    return response.data;
  };

  const resetPassword = async (token, newPassword) => {
    const response = await API.post('/api/auth/reset-password', { token, newPassword });
    return response.data;
  };

  const changePassword = async (oldPassword, newPassword) => {
    const response = await API.post('/api/users/change-password', { oldPassword, newPassword });
    return response.data;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, forgotPassword, resetPassword, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
