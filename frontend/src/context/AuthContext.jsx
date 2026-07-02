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
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('accessToken');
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
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(userData));
    return userData;
  };

  const register = async (username, email, password, role) => {
    const response = await API.post('/api/auth/register', { username, email, password, role });
    return response.data;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  };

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
