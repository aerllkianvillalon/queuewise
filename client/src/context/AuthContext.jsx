import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export const homeFor = (role) =>
  ({ student: '/take', staff: '/staff', admin: '/admin/counters' })[role];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
  }

  function startSession(data) {
    localStorage.setItem('token', data.token);
    setUser(data.user);
  }

  async function login(username, password) {
    startSession(await api('/auth/login', { method: 'POST', body: { username, password } }));
  }

  // A new student is logged in right away.
  async function register(details) {
    startSession(await api('/auth/register', { method: 'POST', body: details }));
  }

  useEffect(() => {
    window.addEventListener('logout', logout);
    if (localStorage.getItem('token')) {
      api('/auth/me').then(setUser).catch(() => {}).finally(() => setLoading(false));
    }
    return () => window.removeEventListener('logout', logout);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
