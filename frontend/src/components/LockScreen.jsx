import { useState } from "react";
import { Eye, EyeOff, Unlock, AlertCircle, RefreshCw, LogOut, Info } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ParticleCanvas from "./ParticleCanvas";

export default function LockScreen({ onUnlock }) {
  const { user, logout } = useAuth();
  const [pw,      setPw]      = useState("");
  const [showPw,  setShowPw]  = useState(false);
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (pw.length < 8) { setError("Password must be at least 8 characters"); return; }
    setLoading(true); setError("");
    try { await onUnlock(pw); } catch (e) { setError(e.message || "Incorrect password"); }
    setLoading(false);
  };

  return (
    <div style={{ minHeight:"100vh",background:"var(--bg-void)",display:"flex",alignItems:"center",justifyContent:"center",padding:20,position:"relative",overflow:"hidden" }}>
      <ParticleCanvas/>
      <div style={{ position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:600,height:600,borderRadius:"50%",background:"radial-gradient(circle,var(--cyber-dim) 0%,transparent 60%)",pointerEvents:"none" }}/>

      <div className="lock-appear" style={{ width:"100%",maxWidth:380,position:"relative",zIndex:10 }}>
        <div style={{ textAlign:"center",marginBottom:28 }}>
          <div style={{ position:"relative",display:"inline-flex",alignItems:"center",justifyContent:"center",marginBottom:20 }}>
            <div style={{ position:"absolute",inset:-20,borderRadius:"50%",border:"1px dashed var(--border)",animation:"dialSpin 20s linear infinite",opacity:.5 }}/>
            <div style={{ position:"absolute",inset:-10,borderRadius:"50%",border:"1px solid var(--border-dim)" }} className="pulse-glow"/>
            <div style={{ width:88,height:88,borderRadius:"50%",background:"radial-gradient(circle at 35% 35%,var(--cyber-dim),var(--bg-card))",border:"1px solid var(--border-active)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"var(--glow-cyber)" }}>
              <Unlock size={34} color="var(--cyber)"/>
            </div>
          </div>
          <h1 style={{ fontFamily:"var(--ff-head)",fontSize:18,fontWeight:700,color:"var(--t1)",letterSpacing:"0.12em",margin:"0 0 10px" }}>ONE MORE STEP</h1>
          {user?.email && (
            <div style={{ display:"inline-flex",alignItems:"center",gap:7,background:"var(--bg-input)",border:"1px solid var(--border-dim)",borderRadius:20,padding:"4px 14px" }}>
              <div style={{ width:6,height:6,borderRadius:"50%",background:"var(--neo)",boxShadow:"var(--glow-neo)" }}/>
              <span style={{ color:"var(--t2)",fontFamily:"var(--ff-mono)",fontSize:11 }}>{user.email}</span>
            </div>
          )}
        </div>

        <div className="glass-card cyber-border-anim" style={{ padding:26 }}>
          <label style={{ display:"block",fontSize:10,color:"var(--t3)",fontFamily:"var(--ff-body)",textTransform:"uppercase",letterSpacing:"0.12em",marginBottom:8 }}>Password</label>
          <div style={{ position:"relative",marginBottom:12 }}>
            <input type={showPw?"text":"password"} value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleSubmit()} placeholder="Enter the password you just signed in with…" className="cave-input" style={{ paddingRight:44,fontFamily:"var(--ff-mono)",fontSize:14,letterSpacing:showPw?"0.06em":"0.15em" }} autoFocus/>
            <button onClick={()=>setShowPw(v=>!v)} style={{ position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--t3)",display:"flex",padding:4 }}>
              {showPw?<EyeOff size={14}/>:<Eye size={14}/>}
            </button>
          </div>

          {error && (
            <div style={{ color:"var(--danger)",fontSize:12,marginBottom:14,display:"flex",alignItems:"flex-start",gap:6 }}>
              <AlertCircle size={12} style={{ flexShrink:0,marginTop:2 }}/><span>{error}</span>
            </div>
          )}

          <button onClick={handleSubmit} disabled={loading} className="btn-primary" style={{ width:"100%",justifyContent:"center",padding:"13px 0",fontSize:14 }}>
            {loading?<><RefreshCw size={14} className="spin"/> Verifying…</>:<><Unlock size={14}/> Unlock Vault</>}
          </button>

          <div style={{ marginTop:14,padding:"10px 13px",background:"var(--bg-input)",borderRadius:9,border:"1px solid var(--border-dim)",display:"flex",gap:8,alignItems:"flex-start" }}>
            <Info size={11} color="var(--t3)" style={{ flexShrink:0,marginTop:1 }}/>
            <p style={{ color:"var(--t3)",fontSize:11,fontFamily:"var(--ff-body)",lineHeight:1.65,margin:0 }}>
              <strong style={{ color:"var(--t2)" }}>Same password</strong> as you just signed in with. This derives your encryption key locally — never sent anywhere.
            </p>
          </div>
        </div>

        <div style={{ textAlign:"center",marginTop:16 }}>
          <button onClick={logout} style={{ background:"none",border:"none",cursor:"pointer",color:"var(--t3)",fontFamily:"var(--ff-body)",fontSize:12,display:"inline-flex",alignItems:"center",gap:5,transition:"color 0.2s" }}
            onMouseEnter={e=>e.currentTarget.style.color="var(--t2)"} onMouseLeave={e=>e.currentTarget.style.color="var(--t3)"}>
            <LogOut size={12}/> Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
