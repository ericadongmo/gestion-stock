import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/ApiService';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const userData = await authApi.me();
          setUser(userData);
          setIsAuthenticated(true);
        } catch (error) {
          console.log('Token invalide ou expiré');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (username, password) => {
    try {
      const data = await authApi.login({ username, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      setIsAuthenticated(true);
      return true;
    } catch (error) {
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
  };

  const hasPermission = (permission) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    if (user.permissions && typeof user.permissions === 'object') {
      return user.permissions[permission] === true || user.permissions.all === true;
    }
    return false;
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, loading, login, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
