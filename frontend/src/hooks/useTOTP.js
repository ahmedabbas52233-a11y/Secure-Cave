import { useState, useEffect, useCallback, useRef } from "react";
import { encryptText, decryptText } from "../utils/crypto";
import { generateTOTP } from "../utils/totp";
import { useAuth } from "../context/AuthContext";

export function useTOTP(masterKey) {
  const { apiFetch } = useAuth();
  const [entries, setEntries] = useState([]);
  const [codes,   setCodes]   = useState({});
  const [times,   setTimes]   = useState({});
  const intervalRef = useRef(null);

  const loadEntries = useCallback(async () => {
    try {
      const { entries: raw } = await apiFetch("/totp");
      setEntries(raw);
    } catch {}
  }, [apiFetch]);

  const addEntry = useCallback(async (name, secret) => {
    const { ciphertext, iv } = await encryptText(secret, masterKey);
    const { entry } = await apiFetch("/totp", { method:"POST", body:JSON.stringify({ name, ciphertext, iv }) });
    setEntries(e => [...e, entry]);
  }, [masterKey, apiFetch]);

  const deleteEntry = useCallback(async (id) => {
    await apiFetch(`/totp/${id}`, { method:"DELETE" });
    setEntries(e => e.filter(x => (x._id||x.id) !== id));
    setCodes(c => { const n={...c}; delete n[id]; return n; });
    setTimes(t => { const n={...t}; delete n[id]; return n; });
  }, [apiFetch]);

  // Tick every second — generate codes and countdown times
  useEffect(() => {
    if (!entries.length || !masterKey) return;
    const tick = async () => {
      const now   = Math.floor(Date.now() / 1000);
      const left  = 30 - (now % 30);
      const newCodes = {}, newTimes = {};
      for (const e of entries) {
        const id = e._id || e.id;
        newTimes[id] = left;
        try {
          const secret = await decryptText(e.ciphertext, e.iv, masterKey);
          if (secret) newCodes[id] = await generateTOTP(secret);
        } catch {}
      }
      setCodes(newCodes); setTimes(newTimes);
    };
    tick();
    intervalRef.current = setInterval(tick, 1000);
    return () => clearInterval(intervalRef.current);
  }, [entries, masterKey]);

  return { entries, codes, times, loadEntries, addEntry, deleteEntry };
}
