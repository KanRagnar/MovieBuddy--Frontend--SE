import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loginUser as apiLogin, logoutUser as apiLogout, fetchUserById, registerUser } from '../api/userApi.js';
import { AUTH_SESSION_EXPIRED_EVENT } from '../api/axiosClient.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedToken = localStorage.getItem('moviebuddy_token');
      if (savedToken?.startsWith('moviebuddy-token-')) {
        localStorage.removeItem('moviebuddy_user');
        localStorage.removeItem('moviebuddy_token');
        return null;
      }
      const saved = localStorage.getItem('moviebuddy_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('moviebuddy_token') || null);
  const [loading, setLoading] = useState(false);
  const [authNotice, setAuthNotice] = useState('');

  const persistSession = (userData, sessionToken) => {
    setUser(userData);
    localStorage.setItem('moviebuddy_user', JSON.stringify(userData));
    if (sessionToken) {
      setToken(sessionToken);
      localStorage.setItem('moviebuddy_token', sessionToken);
    }
  };

  const clearSession = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('moviebuddy_user');
    localStorage.removeItem('moviebuddy_token');
  }, []);

  useEffect(() => {
    const handleSessionExpired = () => {
      clearSession();
      setAuthNotice('Your session expired. Please log in again.');
    };
    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await fetchUserById(user.id);
      if (res?.data) {
        persistSession(res.data, token);
      }
    } catch (err) {
      console.warn('Could not refresh user profile:', err.message);
    }
  }, [user?.id, token]);

  useEffect(() => {
    if (user?.id && token) {
      refreshUser();
    }
  }, []);

  const persistAuthenticatedSession = (response) => {
    const userData = response?.data?.user;
    const sessionToken = response?.data?.token;
    if (!userData || !sessionToken) {
      throw new Error('Authentication response did not include a user and session token.');
    }
    persistSession(userData, sessionToken);
    setAuthNotice('');
    return userData;
  };

  const login = async (username, password) => {
    setLoading(true);
    try {
      const res = await apiLogin(username, password);
      return persistAuthenticatedSession(res);
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      await registerUser(userData);
      const res = await apiLogin(userData.userId, userData.password);
      return persistAuthenticatedSession(res);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await apiLogout();
    } catch {
      // Proceed with local logout even if network fails
    }
    clearSession();
    setAuthNotice('');
  };

  const updateLocalUser = (updatedUser) => {
    persistSession(updatedUser, token);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        authNotice,
        clearAuthNotice: () => setAuthNotice(''),
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        refreshUser,
        updateLocalUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
