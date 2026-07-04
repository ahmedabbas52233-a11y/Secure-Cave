import { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
const AuthContext = createContext(null);
const RAW = import.meta.env.VITE_API_URL || "/api";
const API  = RAW.replace(/\/+$/, ""); // strip trailing slash

export function AuthProvider({ children }) {
  const [token,   setToken]   = useState(() => localStorage.getItem("sc_token"));
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);
  const tokenRef = useRef(token);
  useEffect(() => { tokenRef.current = token; }, [token]);

  const apiFetch = useCallback(async (path, options = {}) => {
    const url = `${API}${path.startsWith("/") ? path : "/" + path}`;
    let res;
    try {
      res = await fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...(tokenRef.current ? { Authorization: `Bearer ${tokenRef.current}` } : {}),
          ...options.headers,
        },
      });
    } catch {
      throw new Error(`Cannot reach server at ${API}. Is the backend running?`);
    }
    let data;
    try { data = await res.json(); } catch { throw new Error(`Non-JSON response (${res.status})`); }
    if (!res.ok) {
      if (Array.isArray(data.errors) && data.errors.length) throw new Error(data.errors[0].msg || "Validation failed");
      if (data.error === "Route not found" && data.path) throw new Error(`Route not found: ${data.method} ${data.path}. ${data.hint || ""}`);
      throw new Error(data.error || "Request failed");
    }
    return data;
  }, []);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    apiFetch("/auth/me")
      .then(({ user: u }) => setUser(u))
      .catch(() => { localStorage.removeItem("sc_token"); tokenRef.current = null; setToken(null); })
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email, password) => {
    const { token: t, user: u } = await apiFetch("/auth/login", { method:"POST", body:JSON.stringify({ email, password }) });
    localStorage.setItem("sc_token", t); tokenRef.current = t; setToken(t); setUser(u);
  };
  const register = async (email, password) => {
    const { token: t, user: u } = await apiFetch("/auth/register", { method:"POST", body:JSON.stringify({ email, password }) });
    localStorage.setItem("sc_token", t); tokenRef.current = t; setToken(t); setUser(u);
  };
  const logout = () => { localStorage.removeItem("sc_token"); tokenRef.current = null; setToken(null); setUser(null); };

  return (
    <AuthContext.Provider value={{ token, user, loading, login, register, logout, apiFetch, apiBase: API }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
