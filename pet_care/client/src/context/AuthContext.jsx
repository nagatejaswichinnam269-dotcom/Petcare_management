import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('petcare_token');
    const savedUser = localStorage.getItem('petcare_user');
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('petcare_user');
      }
      authAPI.getMe()
        .then(res => {
          if (res.data?.user) {
            setUser(res.data.user);
            localStorage.setItem('petcare_user', JSON.stringify(res.data.user));
          }
        })
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      localStorage.removeItem('petcare_token');
      localStorage.removeItem('petcare_user');
      setUser(null);
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    localStorage.removeItem('petcare_token');
    localStorage.removeItem('petcare_user');
    const res = await authAPI.login({ email, password });
    const { token, user: newUser } = res.data;
    localStorage.setItem('petcare_token', token);
    localStorage.setItem('petcare_user', JSON.stringify(newUser));
    setUser(newUser);
    return newUser;
  };

  const register = async (data) => {
    localStorage.removeItem('petcare_token');
    localStorage.removeItem('petcare_user');
    const res = await authAPI.register(data);
    const { token, user: newUser } = res.data;
    localStorage.setItem('petcare_token', token);
    localStorage.setItem('petcare_user', JSON.stringify(newUser));
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    localStorage.removeItem('petcare_token');
    localStorage.removeItem('petcare_user');
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('petcare_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
