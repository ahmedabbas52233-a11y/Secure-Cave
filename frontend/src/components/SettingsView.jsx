import { useRef, useState } from "react";
import { Download, Upload, Shield, CheckCircle, AlertTriangle, Clock, Lock, Key, Trash2, Eye, EyeOff, RefreshCw } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const SEC_ITEMS = [
  ["AES-256-GCM Encryption",    "Passwords encrypted in-browser with a unique IV before any data leaves your device."],
  ["User-Specific PBKDF2 Salt", "PBKDF2-SHA256 (120,000 iterations) with your email as part of the salt — two users with the same password derive different keys."],
  ["Zero-Knowledge Backend",    "Server stores ciphertext + IVs only. Mathematically cannot read your passwords."],
  ["Vault Key Verifier",        "Wrong unlock passwords are detected immediately via an encrypted sentinel — no more silent garbled output."],
  ["HIBP k-Anonymity",          "Breach checks send only the first 5 hex chars of your SHA-1 hash. Full hash never leaves the browser."],
  ["JWT Authentication",        "Every API call requires a signed, expiry-bounded JWT. No session cookies."],
  ["Rate Limiting",             "Auth: 20 req/15 min. API: 100 req/min."],
];

const LOCK_OPTS = [
  { label:"Off",    ms:0          },
  { label:"1 min",  ms:60_000    },
  { label:"5 min",  ms:300_000   },
  { label:"15 min", ms:900_000   },
  { label:"30 min", ms:1_800_000 },
];

function SectionCard({ children }) {
  return (
    <div className="glass-card" style={{ padding:20, marginBottom:16 }}>
      {children}
    </div>
  );
}

function SectionHeader({ icon: Icon, color, title, subtitle }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
      <div style={{ width:36, height:36, borderRadius:9, background:`${color}18`, border:`1px solid ${color}`, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:`0 0 16px ${color}44` }}>
        <Icon size={15} color={color}/>
      </div>
      <div>
        <div style={{ fontFamily:"var(--ff-body)", color:"var(--t1)", fontSize:14, fontWeight:600 }}>{title}</div>
        {subtitle && <div style={{ fontSize:11, color:"var(--t3)", marginTop:1 }}>{subtitle}</div>}
      </div>
    </div>
  );
}

export default function SettingsView({ onExport, onImport, importError, vaultCount, autoLockMs, onAutoLockChange, userEmail, onAccountDeleted }) {
  const fileRef = useRef();
  const { apiFetch, logout } = useAuth();

  // Change password state
  const [pwForm,    setPwForm]    = useState({ current:"", next:"", confirm:"" });
  const [pwShow,    setPwShow]    = useState({ current:false, next:false });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg,     setPwMsg]     = useState(null); // { text, type }

  // Delete account state
  const [delPw,      setDelPw]      = useState("");
  const [delShow,    setDelShow]    = useState(false);
  const [delLoading, setDelLoading] = useState(false);
  const [delMsg,     setDelMsg]     = useState(null);
  const [delConfirm, setDelConfirm] = useState(false);

  const handleChangePassword = async () => {
    setPwMsg(null);
    if (!pwForm.current)             { setPwMsg({ text:"Current password required", type:"error" }); return; }
    if (pwForm.next.length < 8)      { setPwMsg({ text:"New password must be at least 8 characters", type:"error" }); return; }
    if (pwForm.next !== pwForm.confirm){ setPwMsg({ text:"Passwords do not match", type:"error" }); return; }
    setPwLoading(true);
    try {
      await apiFetch("/auth/password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword: pwForm.current, newPassword: pwForm.next }),
      });
      setPwMsg({ text:"Password updated. Note: existing vault entries are still encrypted with your old key — you must re-encrypt them by editing and re-saving each entry, or by exporting/deleting/re-importing.", type:"warning" });
      setPwForm({ current:"", next:"", confirm:"" });
    } catch (e) {
      setPwMsg({ text: e.message, type:"error" });
    }
    setPwLoading(false);
  };

  const handleDeleteAccount = async () => {
    setDelMsg(null);
    if (!delPw) { setDelMsg({ text:"Password required", type:"error" }); return; }
    setDelLoading(true);
    try {
      await apiFetch("/auth/account", {
        method: "DELETE",
        body: JSON.stringify({ password: delPw }),
      });
      logout();
      onAccountDeleted?.();
    } catch (e) {
      setDelMsg({ text: e.message, type:"error" });
    }
    setDelLoading(false);
  };

  return (
    <div style={{ padding:"0 28px 28px" }}>

      {/* ── Auto-lock ──────────────────────────────────────────── */}
      <SectionCard>
        <SectionHeader icon={Clock} color="var(--violet)" title="Auto-Lock" subtitle="Lock vault after idle or when tab is hidden"/>
        <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
          {LOCK_OPTS.map(({ label, ms }) => (
            <button key={ms} onClick={() => onAutoLockChange(ms)} style={{
              padding:"7px 14px", borderRadius:9, cursor:"pointer",
              border:`1px solid ${autoLockMs===ms?"var(--violet)":"var(--border)"}`,
              background: autoLockMs===ms?"var(--violet-dim)":"transparent",
              color: autoLockMs===ms?"var(--violet)":"var(--t3)",
              fontFamily:"var(--ff-body)", fontSize:12, fontWeight:autoLockMs===ms?600:400,
              transition:"all 0.2s", boxShadow:autoLockMs===ms?"var(--glow-violet)":"none",
            }}>{label}</button>
          ))}
        </div>
        {autoLockMs > 0 && (
          <div style={{ marginTop:10, display:"flex", alignItems:"center", gap:6, fontSize:11, color:"var(--cyber)" }}>
            <Lock size={10}/> Also locks immediately when tab is hidden
          </div>
        )}
      </SectionCard>

      {/* ── Change Password ────────────────────────────────────── */}
      <SectionCard>
        <SectionHeader icon={Key} color="var(--cyber)" title="Change Password"
          subtitle="Updates your login credentials — see note below about vault re-encryption"/>

        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {[
            { key:"current", label:"Current Password", show:pwShow.current },
            { key:"next",    label:"New Password",     show:pwShow.next    },
            { key:"confirm", label:"Confirm New Password", show:pwShow.next },
          ].map(({ key, label, show }) => (
            <div key={key}>
              <label style={{ display:"block", fontSize:10, color:"var(--t3)", textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:6, fontFamily:"var(--ff-body)" }}>{label}</label>
              <div style={{ position:"relative" }}>
                <input
                  type={show?"text":"password"}
                  value={pwForm[key]}
                  onChange={e => setPwForm(f => ({ ...f, [key]:e.target.value }))}
                  className="cave-input"
                  style={{ paddingRight:40, fontFamily:"var(--ff-mono)" }}
                  placeholder="••••••••"
                />
                {key !== "confirm" && (
                  <button onClick={() => setPwShow(s => ({ ...s, [key === "current" ? "current" : "next"]: !s[key === "current" ? "current" : "next"] }))}
                    style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"var(--t3)", display:"flex", padding:4 }}>
                    {show ? <EyeOff size={13}/> : <Eye size={13}/>}
                  </button>
                )}
              </div>
            </div>
          ))}

          {pwMsg && (
            <div style={{ padding:"9px 12px", borderRadius:8, background:pwMsg.type==="error"?"var(--danger-dim)":pwMsg.type==="warning"?"var(--ember-dim)":"var(--neo-dim)", border:`1px solid ${pwMsg.type==="error"?"var(--danger)":pwMsg.type==="warning"?"var(--ember)":"var(--neo)"}`, color:pwMsg.type==="error"?"var(--danger)":pwMsg.type==="warning"?"var(--ember)":"var(--neo)", fontSize:12, fontFamily:"var(--ff-body)", lineHeight:1.6 }}>
              {pwMsg.text}
            </div>
          )}

          <button onClick={handleChangePassword} disabled={pwLoading} className="btn-cyber" style={{ justifyContent:"center", gap:6 }}>
            {pwLoading ? <><RefreshCw size={13} className="spin"/> Updating…</> : <><Key size={13}/> Update Password</>}
          </button>
        </div>
      </SectionCard>

      {/* ── Export / Import ────────────────────────────────────── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:16 }}>
        <SectionCard>
          <SectionHeader icon={Download} color="var(--ember)" title="Export Vault"/>
          <div style={{ background:"var(--bg-input)", border:"1px solid var(--ember-dim)", borderRadius:8, padding:"8px 12px", marginBottom:12 }}>
            <p style={{ color:"var(--ember)", fontSize:11, display:"flex", gap:6, margin:0, lineHeight:1.5, fontFamily:"var(--ff-body)" }}>
              <AlertTriangle size={11} style={{ flexShrink:0, marginTop:1 }}/> CSV contains plain-text passwords. Delete after use.
            </p>
          </div>
          <p style={{ color:"var(--t3)", fontSize:12, marginBottom:14, lineHeight:1.6 }}>Exports {vaultCount} entries. Compatible with most password managers.</p>
          <button onClick={onExport} disabled={vaultCount===0} className="btn-cyber" style={{ width:"100%", justifyContent:"center", opacity:vaultCount===0?0.4:1, borderColor:"var(--ember)", color:"var(--ember)" }}>
            <Download size={13}/> Export {vaultCount} Entries
          </button>
        </SectionCard>

        <SectionCard>
          <SectionHeader icon={Upload} color="var(--violet)" title="Import CSV"/>
          <p style={{ color:"var(--t3)", fontSize:12, marginBottom:8, lineHeight:1.6 }}>
            Required: <code style={{ background:"var(--bg-input)", padding:"1px 5px", borderRadius:3, fontSize:11, color:"var(--cyber)", fontFamily:"var(--ff-mono)" }}>site</code>, <code style={{ background:"var(--bg-input)", padding:"1px 5px", borderRadius:3, fontSize:11, color:"var(--cyber)", fontFamily:"var(--ff-mono)" }}>password</code>.
          </p>
          <p style={{ color:"var(--t3)", fontSize:12, marginBottom:14, lineHeight:1.6 }}>Passwords are encrypted before upload.</p>
          <button onClick={() => fileRef.current?.click()} className="btn-cyber" style={{ width:"100%", justifyContent:"center", borderColor:"var(--violet)", color:"var(--violet)" }}>
            <Upload size={13}/> Choose CSV File
          </button>
          <input ref={fileRef} type="file" accept=".csv" onChange={onImport} style={{ display:"none" }}/>
          {importError && <div style={{ color:"var(--danger)", fontSize:11, marginTop:8, display:"flex", gap:5 }}><AlertTriangle size={11}/>{importError}</div>}
        </SectionCard>
      </div>

      {/* ── Security Architecture ──────────────────────────────── */}
      <SectionCard>
        <SectionHeader icon={Shield} color="var(--neo)" title="Security Architecture"/>
        {SEC_ITEMS.map(([title, desc], i) => (
          <div key={title} style={{ display:"flex", gap:12, paddingBottom:14, marginBottom:i<SEC_ITEMS.length-1?14:0, borderBottom:i<SEC_ITEMS.length-1?"1px solid var(--border-dim)":"none" }}>
            <CheckCircle size={14} color="var(--neo)" style={{ flexShrink:0, marginTop:3, filter:"drop-shadow(0 0 4px var(--neo))" }}/>
            <div>
              <div style={{ fontFamily:"var(--ff-body)", fontSize:13, color:"var(--t1)", fontWeight:600 }}>{title}</div>
              <div style={{ fontSize:12, color:"var(--t3)", marginTop:3, lineHeight:1.6 }}>{desc}</div>
            </div>
          </div>
        ))}
      </SectionCard>

      {/* ── Delete Account ─────────────────────────────────────── */}
      <div className="glass-card" style={{ padding:20, border:"1px solid var(--danger)" }}>
        <SectionHeader icon={Trash2} color="var(--danger)" title="Delete Account" subtitle="Permanently delete your account and all vault data"/>

        {!delConfirm ? (
          <button onClick={() => setDelConfirm(true)} className="btn-ghost" style={{ borderColor:"var(--danger)", color:"var(--danger)", justifyContent:"center", width:"100%" }}>
            <Trash2 size={13}/> Delete My Account
          </button>
        ) : (
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            <div style={{ padding:"10px 14px", background:"var(--danger-dim)", border:"1px solid var(--danger)", borderRadius:9, fontSize:12, color:"var(--t2)", fontFamily:"var(--ff-body)", lineHeight:1.7 }}>
              ⚠ This permanently deletes your account, all vault entries, and all 2FA entries. This cannot be undone.
            </div>
            <div>
              <label style={{ display:"block", fontSize:10, color:"var(--t3)", textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:6, fontFamily:"var(--ff-body)" }}>Confirm with your password</label>
              <div style={{ position:"relative" }}>
                <input type={delShow?"text":"password"} value={delPw} onChange={e=>setDelPw(e.target.value)}
                  className="cave-input" placeholder="Enter password to confirm" style={{ paddingRight:40, fontFamily:"var(--ff-mono)" }}/>
                <button onClick={()=>setDelShow(v=>!v)} style={{ position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--t3)",display:"flex",padding:4 }}>
                  {delShow?<EyeOff size={13}/>:<Eye size={13}/>}
                </button>
              </div>
            </div>
            {delMsg && (
              <div style={{ fontSize:12, color:"var(--danger)", fontFamily:"var(--ff-body)" }}>{delMsg.text}</div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={()=>{setDelConfirm(false);setDelPw("");setDelMsg(null);}} className="btn-ghost" style={{ flex:1, justifyContent:"center" }}>Cancel</button>
              <button onClick={handleDeleteAccount} disabled={delLoading} style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:6, background:"var(--danger)", border:"none", color:"white", borderRadius:10, padding:"10px 0", cursor:"pointer", fontFamily:"var(--ff-body)", fontSize:13, fontWeight:700, transition:"all 0.2s" }}>
                {delLoading?<><RefreshCw size={13} className="spin"/>Deleting…</>:<><Trash2 size={13}/>Delete Forever</>}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
