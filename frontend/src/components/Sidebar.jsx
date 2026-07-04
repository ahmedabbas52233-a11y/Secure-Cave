import { Shield, Activity, Hash, Settings, Lock, LogOut, Sun, Moon, X } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const VIEWS = [
  { id:"vault",    icon:Shield,   label:"Vault"    },
  { id:"health",   icon:Activity, label:"Health"   },
  { id:"totp",     icon:Hash,     label:"2FA Codes"},
  { id:"settings", icon:Settings, label:"Settings" },
];

export default function Sidebar({ activeView, setActiveView, vaultCount, onLock, userEmail, isOpen, onClose }) {
  const { theme, toggle } = useTheme();
  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose}/>}
      <div className={`sidebar${isOpen?" open":""}`}>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"6px 12px",marginBottom:24 }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <div style={{ width:32,height:32,borderRadius:9,background:"var(--violet-dim)",border:"1px solid var(--violet)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"var(--glow-violet)" }}>
              <Lock size={14} color="var(--violet)"/>
            </div>
            <div>
              <div style={{ fontFamily:"var(--ff-head)",fontWeight:700,color:"var(--t1)",fontSize:11,letterSpacing:"0.1em" }}>SECURE</div>
              <div style={{ fontFamily:"var(--ff-head)",fontWeight:700,color:"var(--cyber)",fontSize:11,letterSpacing:"0.1em",marginTop:-2,textShadow:"0 0 12px var(--cyber-glow)" }}>CAVE</div>
            </div>
          </div>
          <button onClick={onClose} className="icon-btn hamburger-btn"><X size={14}/></button>
        </div>

        <nav style={{ flex:1,display:"flex",flexDirection:"column",gap:2 }}>
          {VIEWS.map(({ id, icon:Icon, label }) => (
            <button key={id} onClick={()=>{ setActiveView(id); onClose?.(); }} className={`nav-item${activeView===id?" active":""}`}>
              <Icon size={14}/> {label}
              {id==="vault" && (
                <span style={{ marginLeft:"auto",background:activeView==="vault"?"var(--cyber-dim)":"var(--bg-input)",color:activeView==="vault"?"var(--cyber)":"var(--t3)",border:`1px solid ${activeView==="vault"?"var(--border-active)":"var(--border-dim)"}`,borderRadius:8,padding:"1px 8px",fontSize:10,fontFamily:"var(--ff-mono)" }}>
                  {vaultCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div style={{ borderTop:"1px solid var(--border-dim)",paddingTop:12,marginTop:8,display:"flex",flexDirection:"column",gap:2 }}>
          <button onClick={toggle} className="nav-item">
            {theme==="dark"?<Sun size={14}/>:<Moon size={14}/>}
            {theme==="dark"?"Light Mode":"Dark Mode"}
          </button>
          {userEmail && <div style={{ padding:"4px 14px",overflow:"hidden" }}><div style={{ fontSize:10,color:"var(--t3)",fontFamily:"var(--ff-mono)",textOverflow:"ellipsis",overflow:"hidden",whiteSpace:"nowrap" }}>{userEmail}</div></div>}
          <button onClick={onLock} className="nav-item" style={{ color:"var(--danger)",width:"100%" }}>
            <LogOut size={14}/> Lock & Sign Out
          </button>
        </div>
      </div>
    </>
  );
}
