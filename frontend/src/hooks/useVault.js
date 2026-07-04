import { useState, useCallback } from "react";
import { encryptText, decryptText } from "../utils/crypto";
import { useAuth } from "../context/AuthContext";

export function useVault(masterKey) {
  const { apiFetch } = useAuth();
  const [vault,          setVault]          = useState([]);
  const [decryptedPws,   setDecryptedPws]   = useState({});
  const [decryptedNotes, setDecryptedNotes] = useState({});
  const [visiblePws,     setVisiblePws]     = useState({});
  const [loading,        setLoading]        = useState(false);

  const loadVault = useCallback(async () => {
    setLoading(true);
    try { const { entries } = await apiFetch("/vault"); setVault(entries); }
    finally { setLoading(false); }
  }, [apiFetch]);

  const getDecrypted = useCallback(async (entry) => {
    const id = entry._id || entry.id;
    if (decryptedPws[id]) return decryptedPws[id];
    const pw = await decryptText(entry.ciphertext, entry.iv, masterKey);
    setDecryptedPws(d => ({ ...d, [id]: pw }));
    return pw;
  }, [decryptedPws, masterKey]);

  const getDecryptedNotes = useCallback(async (entry) => {
    const id = entry._id || entry.id;
    if (decryptedNotes[id] !== undefined) return decryptedNotes[id];
    if (!entry.notesCiphertext) { setDecryptedNotes(d => ({ ...d, [id]: "" })); return ""; }
    const notes = await decryptText(entry.notesCiphertext, entry.notesIv, masterKey);
    setDecryptedNotes(d => ({ ...d, [id]: notes }));
    return notes;
  }, [decryptedNotes, masterKey]);

  // FIX: revealAll — decrypts every entry so HealthView can scan the whole vault
  const revealAll = useCallback(async () => {
    for (const entry of vault) {
      const id = entry._id || entry.id;
      if (!decryptedPws[id]) {
        const pw = await decryptText(entry.ciphertext, entry.iv, masterKey);
        setDecryptedPws(d => ({ ...d, [id]: pw }));
      }
    }
  }, [vault, decryptedPws, masterKey]);

  const addEntry = useCallback(async ({ site, username, password, category, notes="" }) => {
    const { ciphertext, iv }              = await encryptText(password, masterKey);
    const { ciphertext:nc, iv:niv }       = notes ? await encryptText(notes, masterKey) : { ciphertext:"", iv:"" };
    const { entry } = await apiFetch("/vault", {
      method:"POST",
      body: JSON.stringify({ site,username,ciphertext,iv,category,notesCiphertext:nc,notesIv:niv }),
    });
    setVault(v => [entry,...v]);
    const id = entry._id;
    setDecryptedPws(d   => ({ ...d, [id]: password }));
    setDecryptedNotes(d => ({ ...d, [id]: notes    }));
    return entry;
  }, [masterKey, apiFetch]);

  const updateEntry = useCallback(async (id, { site, username, password, category, notes="" }) => {
    const { ciphertext, iv }        = await encryptText(password, masterKey);
    const { ciphertext:nc, iv:niv } = notes ? await encryptText(notes, masterKey) : { ciphertext:"", iv:"" };
    const { entry } = await apiFetch(`/vault/${id}`, {
      method:"PUT",
      body: JSON.stringify({ site,username,ciphertext,iv,category,notesCiphertext:nc,notesIv:niv }),
    });
    setVault(v => v.map(e => e._id===id ? entry : e));
    setDecryptedPws(d   => ({ ...d, [id]: password }));
    setDecryptedNotes(d => ({ ...d, [id]: notes    }));
    return entry;
  }, [masterKey, apiFetch]);

  const deleteEntry = useCallback(async (id) => {
    await apiFetch(`/vault/${id}`, { method:"DELETE" });
    setVault(v => v.filter(e => e._id!==id));
    setDecryptedPws(d   => { const n={...d}; delete n[id]; return n; });
    setDecryptedNotes(d => { const n={...d}; delete n[id]; return n; });
    setVisiblePws(v     => { const n={...v}; delete n[id]; return n; });
  }, [apiFetch]);

  const toggleVisible = useCallback(async (entry) => {
    const id = entry._id || entry.id;
    if (!visiblePws[id]) await getDecrypted(entry);
    setVisiblePws(v => ({ ...v, [id]: !v[id] }));
  }, [visiblePws, getDecrypted]);

  return {
    vault, decryptedPws, decryptedNotes, visiblePws, loading,
    loadVault, getDecrypted, getDecryptedNotes, revealAll,
    addEntry, updateEntry, deleteEntry, toggleVisible,
  };
}
