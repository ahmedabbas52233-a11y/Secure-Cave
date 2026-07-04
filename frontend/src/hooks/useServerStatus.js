import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
export function useServerStatus() {
  const { apiBase } = useAuth();
  const [status, setStatus] = useState("checking");
  useEffect(() => {
    let cancelled = false;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    fetch(`${apiBase}/health`, { signal: ctrl.signal })
      .then(r => { if (!cancelled) setStatus(r.ok ? "online" : "offline"); })
      .catch(() => { if (!cancelled) setStatus("offline"); })
      .finally(() => clearTimeout(timer));
    return () => { cancelled = true; ctrl.abort(); };
  }, [apiBase]);
  return status;
}
