import { useState } from "react";
import { Eye, EyeOff, LogIn, UserPlus, AlertCircle, RefreshCw, WifiOff, Info, Shield } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useServerStatus } from "../hooks/useServerStatus";
import ParticleCanvas from "./ParticleCanvas";

export default function AuthScreen() {
  const { login, register, apiBase } = useAuth();
  const serverStatus = useServerStatus();
  const [mode,    setMode]    = useState("login");
  const [email,   setEmail]   = useState("");
  const [pw,      setPw]      = useState("");
  const [showPw,  setShowPw]  = useState(false);
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError("");
    if (!email.trim()) { setError("Email is required"); return; }
    if (pw.length < 8) { setError("Password must be at least 8 characters"); return; }
    setLoading(true);
    try {
      if (mode === "login") await login(email.trim(), pw);
      else                  await register(email.trim(), pw);
    } catch (e) { setError(e.message || "Something went wrong"); }
    setLoading(false);
  };

  const switchMode = m => { setMode(m); setError(""); setPw(""); };

  return (
    <div style={{ minHeight:"100vh",background:"var(--bg-void)",display:"flex",alignItems:"center",justifyContent:"center",padding:20,position:"relative",overflow:"hidden" }}>
      <ParticleCanvas/>
      <div style={{ position:"absolute",top:"10%",left:"20%",width:400,height:400,borderRadius:"50%",background:"radial-gradient(circle,var(--violet-dim) 0%,transparent 70%)",pointerEvents:"none" }}/>
      <div style={{ position:"absolute",bottom:"10%",right:"20%",width:320,height:320,borderRadius:"50%",background:"radial-gradient(circle,var(--cyber-dim) 0%,transparent 70%)",pointerEvents:"none" }}/>

      <div className="lock-appear" style={{ width:"100%",maxWidth:420,position:"relative",zIndex:10 }}>
        {serverStatus === "offline" && (
          <div style={{ background:"var(--danger-dim)",border:"1px solid var(--danger)",borderRadius:12,padding:"12px 16px",marginBottom:16,display:"flex",gap:10,alignItems:"flex-start" }}>
            <WifiOff size={14} color="var(--danger)" style={{ flexShrink:0,marginTop:1 }}/>
            <div>
              <div style={{ color:"var(--danger)",fontSize:12,fontWeight:600,fontFamily:"var(--ff-body)" }}>Backend unreachable</div>
              <div style={{ color:"var(--t2)",fontSize:11,marginTop:3,fontFamily:"var(--ff-mono)",lineHeight:1.6 }}>
                Tried: {apiBase}/health<br/>Run: <code>cd backend &amp;&amp; npm run dev</code>
              </div>
            </div>
          </div>
        )}

        <div style={{ textAlign:"center",marginBottom:28 }}>
          <div style={{ position:"relative",display:"inline-flex",alignItems:"center",justifyContent:"center",marginBottom:16 }}>
            <div style={{ width:76,height:76,borderRadius:"50%",background:"radial-gradient(circle at 30% 30%,var(--violet-dim),var(--bg-card))",border:"1px solid var(--border)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"var(--glow-violet)" }}>
              <Shield size={32} color="var(--violet)"/>
            </div>
            <div style={{ position:"absolute",inset:-10,borderRadius:"50%",border:"1px solid var(--border-dim)" }} className="pulse-glow"/>
          </div>
          <h1 style={{ fontFamily:"var(--ff-head)",fontSize:22,fontWeight:700,color:"var(--t1)",letterSpacing:"0.15em",margin:0 }}>SECURE CAVE</h1>
          <p style={{ color:"var(--t3)",fontSize:10,marginTop:6,letterSpacing:"0.25em",textTransform:"uppercase",fontFamily:"var(--ff-body)" }}>Zero-Knowledge Password Vault</p>
        </div>

        <div className="glass-card cyber-border-anim" style={{ padding:28 }}>
          <div style={{ display:"flex",background:"var(--bg-input)",borderRadius:10,padding:3,marginBottom:24,gap:3 }}>
            {[["login","Sign In"],["register","Register"]].map(([m,l])=>(
              <button key={m} onClick={()=>switchMode(m)} style={{ flex:1,padding:"8px 0",borderRadius:8,border:"none",cursor:"pointer",background:mode===m?"var(--cyber-dim)":"transparent",color:mode===m?"var(--cyber)":"var(--t3)",fontFamily:"var(--ff-body)",fontSize:12,fontWeight:600,boxShadow:mode===m?"var(--glow-cyber)":"none",transition:"all 0.2s" }}>{l}</button>
            ))}
          </div>

          <div style={{ marginBottom:14 }}>
            <label style={{ display:"block",fontSize:10,color:"var(--t3)",fontFamily:"var(--ff-body)",textTransform:"uppercase",letterSpacing:"0.12em",marginBottom:7 }}>Email</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleSubmit()} placeholder="user@example.com" className="cave-input" autoFocus/>
          </div>

          <div style={{ marginBottom:8 }}>
            <label style={{ display:"block",fontSize:10,color:"var(--t3)",fontFamily:"var(--ff-body)",textTransform:"uppercase",letterSpacing:"0.12em",marginBottom:7 }}>Password</label>
            <div style={{ position:"relative" }}>
              <input type={showPw?"text":"password"} value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleSubmit()} placeholder="Min 8 characters…" className="cave-input" style={{ paddingRight:44,fontFamily:"var(--ff-mono)",letterSpacing:showPw?"0.05em":"0.15em" }}/>
              <button onClick={()=>setShowPw(v=>!v)} style={{ position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--t3)",display:"flex",padding:4 }}>
                {showPw?<EyeOff size={14}/>:<Eye size={14}/>}
              </button>
            </div>
          </div>

          {error && (
            <div style={{ color:"var(--danger)",fontSize:12,margin:"10px 0",display:"flex",alignItems:"flex-start",gap:6 }}>
              <AlertCircle size={12} style={{ flexShrink:0,marginTop:2 }}/><span>{error}</span>
            </div>
          )}

          <button onClick={handleSubmit} disabled={loading||serverStatus==="offline"} className="btn-primary" style={{ width:"100%",justifyContent:"center",padding:"13px 0",marginTop:18,fontSize:14 }}>
            {loading
              ? <><RefreshCw size={14} className="spin"/> {mode==="login"?"Signing in…":"Creating…"}</>
              : mode==="login" ? <><LogIn size={14}/> Enter the Cave</> : <><UserPlus size={14}/> Create Account</>
            }
          </button>

          <div style={{ marginTop:16,padding:"12px 14px",background:"var(--bg-input)",borderRadius:10,border:"1px solid var(--border-dim)",display:"flex",gap:9,alignItems:"flex-start" }}>
            <Info size={12} color="var(--t3)" style={{ flexShrink:0,marginTop:1 }}/>
            <p style={{ color:"var(--t3)",fontSize:11,fontFamily:"var(--ff-body)",lineHeight:1.7,margin:0 }}>
              {mode==="register"
                ? "Your password authenticates you AND encrypts your vault locally. After registering you'll enter it once more to unlock your vault — that step never leaves your browser."
                : "After signing in you'll unlock your vault with this same password. That step is client-side only — nothing is sent to the server."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
