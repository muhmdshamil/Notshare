import { useEffect, useMemo, useState, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'

export function useDebounce(value, delay = 300) {
  const [v, setV] = useState(value)
  useEffect(() => { const t = setTimeout(()=>setV(value), delay); return ()=>clearTimeout(t) }, [value, delay])
  return v
}

export function useQueryParams() {
  const location = useLocation()
  const navigate = useNavigate()
  const params = useMemo(() => new URLSearchParams(location.search), [location.search])
  function setParam(key, val) {
    const p = new URLSearchParams(location.search)
    if (val) p.set(key, val); else p.delete(key)
    navigate({ search: p.toString() }, { replace: true })
  }
  return [params, setParam]
}

export function useAuth() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token');
    return token ? jwtDecode(token) : null;
  });

  const login = useCallback((token) => {
    localStorage.setItem('token', token);
    const decoded = jwtDecode(token);
    setUser(decoded);
    return decoded;
  }, []);

  const logout = useCallback(() => {
    // Clear token from localStorage
    localStorage.removeItem('token');
    // Clear user state
    setUser(null);
    // Force a full page reload to ensure all state is cleared
    window.location.href = '/login';
  }, []);

  return {
    user,
    isAuthenticated: !!user,
    login,
    logout
  };
}
