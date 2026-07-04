import { createContext, useContext, useState, useEffect } from "react";
const ThemeContext = createContext(null);
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem("sc_theme") || "dark");
  useEffect(() => { document.documentElement.setAttribute("data-theme", theme); localStorage.setItem("sc_theme", theme); }, [theme]);
  const toggle = () => setTheme(t => t === "dark" ? "light" : "dark");
  // All C values are CSS var() references — they resolve at paint time,
  // so toggling the data-theme attribute is all that's needed. No re-render required.
  const C = {
    bgVoid:"var(--bg-void)", bgDepth:"var(--bg-depth)", bgPanel:"var(--bg-panel)",
    bgCard:"var(--bg-card)", bgInput:"var(--bg-input)", border:"var(--border)",
    borderDim:"var(--border-dim)", cyber:"var(--cyber)", cyberDim:"var(--cyber-dim)",
    violet:"var(--violet)", violetDim:"var(--violet-dim)", neo:"var(--neo)",
    neoDim:"var(--neo-dim)", ember:"var(--ember)", danger:"var(--danger)",
    t1:"var(--t1)", t2:"var(--t2)", t3:"var(--t3)", t4:"var(--t4)",
  };
  return <ThemeContext.Provider value={{ theme, toggle, C }}>{children}</ThemeContext.Provider>;
}
export const useTheme = () => useContext(ThemeContext);
