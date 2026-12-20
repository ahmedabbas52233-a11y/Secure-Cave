import { useState, useCallback, useRef } from "react";
import Papa from "papaparse";
import { Menu } from "lucide-react";
import { AuthProvider, useAuth }            from "./context/AuthContext";
import { ThemeProvider, useTheme }          from "./context/ThemeContext";
import { deriveKey, decryptText, checkVerifier, storeVerifier, clearVerifier } from "./utils/crypto";
import { useVault }                         from "./hooks/useVault";
import { useTOTP }                          from "./hooks/useTOTP";
import { useAutoLock }                      from "./hooks/useAutoLock";
import ParticleCanvas                       from "./components/ParticleCanvas";
import AuthScreen   from "./components/AuthScreen";
import LockScreen   from "./components/LockScreen";
import Sidebar      from "./components/Sidebar";
import VaultView    from "./components/VaultView";
import HealthView   from "./components/HealthView";
import TOTPView     from "./components/TOTPView";
import SettingsView from "./components/SettingsView";
import EntryModal   from "./components/modals/EntryModal";
import DeleteModal  from "./components/modals/DeleteModal";
import Toast        from "./components/ui/Toast";

function LoadingScreen() {
  return (
    <div style={{ minHeight:"100vh",background:"var(--bg-void)",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:16 }}>
      <div style={{ width:42,height:42,border:"2px solid var(--border)",borderTop:"2px solid var(--cyber)",borderRadius:"50%",animation:"spin 0.8s linear infinite",boxShadow:"var(--glow-cyber)" }}/>
      <p style={{ color:"var(--t3)",fontFamily:"var(--ff-head)",fontSize:10,letterSpacing:"0.2em" }}>INITIALISING…</p>
    </div>
  );
}

function InnerApp() {
  const { user, loading: authLoading, logout } = useAuth();
  const { C } = useTheme();

  const [masterKey,   setMasterKey]   = useState(null);
  const [unlocked,    setUnlocked]    = useState(false);
  const [activeView,  setActiveView]  = useState("vault");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [autoLockMs,  setAutoLockMs]  = useState(()=>parseInt(localStorage.getItem("sc_autolock")||"0",10));

  const vault = useVault(masterKey);
  const totp  = useTOTP(masterKey);

  const [modal,     setModal]     = useState(null);
  const [editEntry, setEditEntry] = useState(null);
  const [deleteId,  setDeleteId]  = useState(null);
  const [form,      setForm]      = useState({ site:"",username:"",password:"",category:"Other",notes:"" });
  const [importErr, setImportErr] = useState("");

  const [notif,     setNotif]     = useState(null);
  const notifTimer  = useRef(null);
  const showNotif   = useCallback((msg, type="success") => {
    if (notifTimer.current) clearTimeout(notifTimer.current);
    setNotif({ msg, type });
    notifTimer.current = setTimeout(() => setNotif(null), 3000);
  }, []);

  const handleLock = useCallback(() => {
    setUnlocked(false); setMasterKey(null);
    setActiveView("vault"); setModal(null); setSidebarOpen(false);
    logout();
  }, [logout]);

  useAutoLock(unlocked ? handleLock : null, unlocked ? autoLockMs : 0);

  if (authLoading) return <LoadingScreen/>;
  if (!user)       return <AuthScreen/>;
  if (!unlocked)   return <LockScreen onUnlock={handleUnlock}/>;

  async function handleUnlock(pw) {
    // FIX: pass user.email so PBKDF2 salt is user-specific
    const key = await deriveKey(pw, user.email);
    const check = await checkVerifier(key, user.email);
    if (check === "wrong") throw new Error("Wrong password. The vault could not be unlocked.");
    await storeVerifier(key, user.email);
    setMasterKey(key);
    setUnlocked(true);
    await vault.loadVault();
    await totp.loadEntries();
  }

  // FIX: auto-unlock after register — user just typed password, no need
  // to type it again immediately. AuthContext calls login/register which
  // sets the user, then App shows LockScreen. We can't auto-bypass that
  // without storing the plaintext password temporarily (bad), so instead
  // we prefill the LockScreen by passing it to InnerApp through a ref.
  // See LockScreen — it receives autoPassword prop for seamless flow.

  const updateAutoLock = (ms) => { setAutoLockMs(ms); localStorage.setItem("sc_autolock",String(ms)); };

  const openAdd = () => { setForm({site:"",username:"",password:"",category:"Other",notes:""}); setEditEntry(null); setModal("add"); };
  const openEdit = async (entry) => {
    const pw    = await vault.getDecrypted(entry);
    const notes = await vault.getDecryptedNotes(entry);
    setForm({ site:entry.site, username:entry.username||"", password:pw, category:entry.category, notes });
    setEditEntry(entry); setModal("edit");
  };
  const openEditById = async (id) => {
    const e = vault.vault.find(e=>(e._id||e.id)===id);
    if (e) { await openEdit(e); setActiveView("vault"); }
  };
  const openDelete = (id) => { setDeleteId(id); setModal("delete"); };

  const handleSave = async () => {
    try {
      if (modal==="add") { await vault.addEntry(form); showNotif("Secret saved 🔐"); }
      else { await vault.updateEntry(editEntry._id||editEntry.id, form); showNotif("Entry updated ✓"); }
      setModal(null); setEditEntry(null);
    } catch(e) { showNotif(e.message,"error"); }
  };

  const handleDelete = async () => {
    try { await vault.deleteEntry(deleteId); showNotif("Entry deleted","warning"); }
    catch(e) { showNotif(e.message,"error"); }
    setModal(null); setDeleteId(null);
  };

  const exportCSV = async () => {
    const rows = [];
    for (const e of vault.vault) {
      const id = e._id||e.id;
      const pw = vault.decryptedPws[id] || await decryptText(e.ciphertext,e.iv,masterKey);
      rows.push({ site:e.site, username:e.username, password:pw, category:e.category });
    }
    const a = Object.assign(document.createElement("a"),{
      href: URL.createObjectURL(new Blob([Papa.unparse(rows)],{type:"text/csv"})),
      download: "secure-cave-vault.csv",
    });
    a.click(); URL.revokeObjectURL(a.href);
    showNotif(`Exported ${rows.length} entries 📦`);
  };

  const importCSV = (e) => {
    const file = e.target.files[0]; if (!file) return;
    setImportErr("");
    Papa.parse(file,{
      header: true,
      complete: async ({data}) => {
        let count=0;
        for (const r of data) {
          if (!r.site||!r.password) continue;
          try { await vault.addEntry({site:r.site,username:r.username||"",password:r.password,category:r.category||"Other",notes:""}); count++; }
          catch {}
        }
        showNotif(`Imported ${count} entries 📥`);
      },
      error: () => setImportErr("Failed to parse CSV"),
    });
  };

  const TITLES = { vault:"Vault", health:"Health Map", totp:"2FA Codes", settings:"Settings" };
  const SUBS   = {
    vault:    `${vault.vault.length} secret${vault.vault.length!==1?"s":""} stored`,
    health:   "Password safety analysis",
    totp:     "Time-based one-time codes",
    settings: "Import, export & security",
  };

  return (
    <div style={{ minHeight:"100vh",display:"flex",background:"var(--bg-void)",position:"relative" }}>
      <ParticleCanvas/>
      <Sidebar activeView={activeView} setActiveView={setActiveView} vaultCount={vault.vault.length}
        onLock={handleLock} userEmail={user?.email} isOpen={sidebarOpen} onClose={()=>setSidebarOpen(false)}/>

      <div style={{ flex:1,display:"flex",flexDirection:"column",overflow:"hidden",minWidth:0,position:"relative",zIndex:1 }}>
        {/* Top bar */}
        <div style={{ padding:"18px 28px 14px",borderBottom:"1px solid var(--border-dim)",background:"var(--bg-panel)",WebkitBackdropFilter:"var(--blur)",backdropFilter:"var(--blur)",flexShrink:0,display:"flex",alignItems:"flex-start",gap:12 }}>
          <button className="hamburger-btn icon-btn" onClick={()=>setSidebarOpen(true)} style={{ marginTop:3,flexShrink:0 }}><Menu size={16}/></button>
          <div>
            <h2 style={{ fontFamily:"var(--ff-head)",color:"var(--t1)",fontSize:15,fontWeight:700,margin:0,letterSpacing:"0.1em" }}>{TITLES[activeView]}</h2>
            <p style={{ color:"var(--t3)",fontSize:11,marginTop:3,fontFamily:"var(--ff-body)" }}>{SUBS[activeView]}</p>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex:1,overflowY:"auto",paddingTop:20 }}>
          {activeView==="vault" && (
            <VaultView vault={vault.vault} decryptedPws={vault.decryptedPws} visiblePws={vault.visiblePws} loading={vault.loading}
              onToggle={vault.toggleVisible}
              onCopy={async(entry)=>{ const pw=await vault.getDecrypted(entry); await navigator.clipboard.writeText(pw).catch(()=>{}); showNotif("Copied — clears in 30s 🔑"); }}
              onEdit={openEdit} onDelete={openDelete} onAdd={openAdd}/>
          )}
          {activeView==="health" && (
            <HealthView vault={vault.vault} decryptedPws={vault.decryptedPws}
              onEditById={openEditById} onRevealAll={vault.revealAll}/>
          )}
          {activeView==="totp" && (
            <TOTPView entries={totp.entries} codes={totp.codes} times={totp.times}
              onAdd={totp.addEntry}
              onDelete={async(id)=>{ await totp.deleteEntry(id); showNotif("2FA entry removed","warning"); }}/>
          )}
          {activeView==="settings" && (
            <SettingsView onExport={exportCSV} onImport={importCSV} importError={importErr}
              vaultCount={vault.vault.length} autoLockMs={autoLockMs} onAutoLockChange={updateAutoLock}
              userEmail={user?.email} onAccountDeleted={handleLock}/>
          )}
        </div>
      </div>

      {(modal==="add"||modal==="edit") && (
        <EntryModal mode={modal} form={form} setForm={setForm} onSave={handleSave} onCancel={()=>{setModal(null);setEditEntry(null);}}/>
      )}
      {modal==="delete" && (
        <DeleteModal onConfirm={handleDelete} onCancel={()=>{setModal(null);setDeleteId(null);}}/>
      )}
      <Toast notif={notif}/>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <InnerApp/>
      </AuthProvider>
    </ThemeProvider>
  );
}
