import { useState } from "react";
import { Plus, Trash2, Hash, Copy, Check, Info } from "lucide-react";

function RingTimer({ timeLeft, period=30 }) {
  const r=20, circ=2*Math.PI*r;
  const color=(timeLeft<=5)?"var(--danger)":(timeLeft<=10)?"var(--ember)":"var(--neo)";
  return (
    <svg width="52" height="52" viewBox="0 0 52 52">
      <circle cx="26" cy="26" r={r} fill="none" stroke="var(--border)" strokeWidth="3"/>
      <circle cx="26" cy="26" r={r} fill="none" stroke={color} strokeWidth="3"
        strokeDasharray={`${(timeLeft/period)*circ} ${circ}`} strokeLinecap="round"
        transform="rotate(-90 26 26)"
        style={{ transition:"stroke-dasharray 1s linear,stroke 0.4s", filter:`drop-shadow(0 0 6px ${color})` }}/>
      <text x="26" y="30" textAnchor="middle" fill={color} fontSize="12" fontFamily="var(--ff-mono)" fontWeight="600">{timeLeft??30}</text>
    </svg>
  );
}

function TOTPCard({ entry, code, timeLeft, onDelete }) {
  const [copied, setCopied] = useState(false);
  const fmt   = code ? `${code.slice(0,3)} ${code.slice(3)}` : "--- ---";
  const color = (timeLeft??30)<=5?"var(--danger)":(timeLeft??30)<=10?"var(--ember)":"var(--neo)";
  const handleCopy = async () => {
    await navigator.clipboard.writeText(code||"").catch(()=>{});
    setCopied(true); setTimeout(()=>setCopied(false),1600);
  };
  return (
    <div className="pw-card" style={{ display:"flex",alignItems:"center",gap:16 }}>
      <div style={{ flexShrink:0 }}><RingTimer timeLeft={timeLeft??30}/></div>
      <div style={{ flex:1,minWidth:0 }}>
        <div style={{ fontFamily:"var(--ff-body)",fontWeight:600,color:"var(--t1)",fontSize:13,marginBottom:4,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{entry.name}</div>
        <div style={{ fontFamily:"var(--ff-mono)",fontSize:26,fontWeight:700,color,letterSpacing:"0.2em",lineHeight:1,filter:`drop-shadow(0 0 8px ${color})` }}>{fmt}</div>
      </div>
      <div style={{ display:"flex",gap:6,flexShrink:0 }}>
        <button onClick={handleCopy} className="icon-btn" style={copied?{color:"var(--neo)"}:{}} title="Copy code">{copied?<Check size={13}/>:<Copy size={13}/>}</button>
        <button onClick={onDelete}   className="icon-btn danger" title="Remove"><Trash2 size={13}/></button>
      </div>
    </div>
  );
}

export default function TOTPView({ entries, codes, times, onAdd, onDelete }) {
  const [name,secret,open,error,setName,setSecret,setOpen,setError] = (() => {
    const [n,sn]=useState(""); const [s,ss]=useState(""); const [o,so]=useState(false); const [e,se]=useState("");
    return [n,s,o,e,sn,ss,so,se];
  })();

  const handleAdd = () => {
    if(!name.trim())  { setError("Service name required"); return; }
    if(!secret.trim()){ setError("TOTP secret required");  return; }
    if(!/^[A-Z2-7]+=*$/i.test(secret.trim().replace(/\s/g,"")))
      { setError("Invalid secret — should contain only letters A–Z and digits 2–7"); return; }
    onAdd(name.trim(), secret.trim().toUpperCase().replace(/\s/g,""));
    setName(""); setSecret(""); setOpen(false); setError("");
  };

  return (
    <div style={{ padding:"0 28px 28px" }}>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16 }}>
        <p style={{ color:"var(--t3)",fontSize:13,margin:0,fontFamily:"var(--ff-body)" }}>
          {entries.length>0?`${entries.length} active code${entries.length!==1?"s":""}`:"Time-based one-time codes"}
        </p>
        <button onClick={()=>{setOpen(o=>!o);setError("");}} className="btn-primary" style={{ padding:"8px 16px",fontSize:12 }}>
          <Plus size={13}/> Add 2FA
        </button>
      </div>

      {open && (
        <div className="glass-card" style={{ padding:18,marginBottom:20,animation:"slideUp 0.2s ease" }}>
          <div style={{ fontFamily:"var(--ff-head)",color:"var(--cyber)",fontSize:12,fontWeight:700,marginBottom:12,letterSpacing:"0.1em" }}>ADD 2FA ACCOUNT</div>
          {/* FIX: plain-language guide — before this, "Base32 TOTP secret" with zero explanation */}
          <div style={{ background:"var(--bg-input)",border:"1px solid var(--border-dim)",borderRadius:9,padding:"10px 14px",marginBottom:14,display:"flex",gap:9,alignItems:"flex-start" }}>
            <Info size={13} color="var(--t3)" style={{ flexShrink:0,marginTop:1 }}/>
            <p style={{ color:"var(--t3)",fontSize:11,fontFamily:"var(--ff-body)",lineHeight:1.7,margin:0 }}>
              Go to your account's security settings → look for <strong style={{ color:"var(--t2)" }}>Authenticator app</strong> or <strong style={{ color:"var(--t2)" }}>2-Step Verification</strong> → choose <strong style={{ color:"var(--t2)" }}>"Can't scan QR code?"</strong> to reveal a text secret like&nbsp;
              <code style={{ background:"var(--bg-void)",padding:"1px 5px",borderRadius:3,fontFamily:"var(--ff-mono)",fontSize:10,color:"var(--cyber)" }}>JBSWY3DPEHPK3PXP</code>. Paste it below.
            </p>
          </div>
          <div style={{ display:"flex",gap:10,marginBottom:10,flexWrap:"wrap" }}>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Service (e.g. GitHub)" className="cave-input" style={{ flex:"1 1 160px" }}/>
            <input value={secret} onChange={e=>setSecret(e.target.value)} placeholder="Base32 secret key" className="cave-input" style={{ flex:"2 1 220px",fontFamily:"var(--ff-mono)",letterSpacing:"0.06em" }}/>
          </div>
          {error&&<div style={{ color:"var(--danger)",fontSize:11,marginBottom:10 }}>{error}</div>}
          <div style={{ display:"flex",gap:8 }}>
            <button onClick={()=>{setOpen(false);setError("");}} className="btn-ghost" style={{ flex:1,justifyContent:"center" }}>Cancel</button>
            <button onClick={handleAdd} className="btn-primary" style={{ flex:2,justifyContent:"center" }}>Activate</button>
          </div>
        </div>
      )}

      {entries.length===0&&!open ? (
        <div style={{ textAlign:"center",padding:"56px 20px" }}>
          <Hash size={36} style={{ margin:"0 auto 16px",display:"block",color:"var(--t4)",filter:"drop-shadow(0 0 10px var(--cyber-dim))" }}/>
          <p style={{ fontFamily:"var(--ff-head)",color:"var(--t3)",fontSize:12,letterSpacing:"0.08em",marginBottom:6 }}>NO 2FA ACCOUNTS</p>
          <p style={{ color:"var(--t3)",fontSize:12,fontFamily:"var(--ff-body)",lineHeight:1.7 }}>Add a service's secret key to generate live 6-digit codes — no phone needed.</p>
        </div>
      ) : (
        <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
          {entries.map(e=>{const id=e._id||e.id;return <TOTPCard key={id} entry={e} code={codes[id]} timeLeft={times[id]} onDelete={()=>onDelete(id)}/>;}) }
        </div>
      )}
    </div>
  );
}
