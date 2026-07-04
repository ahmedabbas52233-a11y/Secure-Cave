import { useState, useRef, useEffect } from "react";
import { Eye, EyeOff, Copy, Edit2, Trash2, Check, StickyNote, User, ExternalLink } from "lucide-react";
import Favicon from "./ui/Favicon";
import { analyzeStrength } from "../utils/strength";

const CAT = { Social:{color:"var(--cat-social)"},Work:{color:"var(--cat-work)"},Finance:{color:"var(--cat-finance)"},Other:{color:"var(--cat-other)"} };
const CLIPBOARD_CLEAR_MS = 30_000;

export default function PasswordCard({ entry, decryptedPw, visible, onToggle, onCopy, onEdit, onDelete }) {
  const [copiedPw,   setCopiedPw]   = useState(false);
  const [copiedUser, setCopiedUser] = useState(false);
  const cardRef    = useRef(null);
  const clearTimer = useRef(null);

  const str     = analyzeStrength(decryptedPw || "");
  const cat     = CAT[entry.category] || CAT.Other;
  const refDate = entry.updatedAt || entry.createdAt;
  const ageWarn = refDate && (Date.now() - new Date(refDate)) > 90 * 86_400_000;
  const hasNotes= !!(entry.notesCiphertext);

  // FIX: clipboard auto-clear after 30s — industry standard
  const handleCopyPw = async () => {
    await onCopy();
    setCopiedPw(true);
    setTimeout(() => setCopiedPw(false), 1600);
    clearTimeout(clearTimer.current);
    clearTimer.current = setTimeout(() => navigator.clipboard.writeText("").catch(()=>{}), CLIPBOARD_CLEAR_MS);
  };

  // FIX: copy username — every real password manager has this
  const handleCopyUser = async () => {
    if (!entry.username) return;
    await navigator.clipboard.writeText(entry.username).catch(()=>{});
    setCopiedUser(true);
    setTimeout(() => setCopiedUser(false), 1600);
  };

  // FIX: visit site — opens safely with noopener,noreferrer
  const handleVisit = () => {
    const url = entry.site.startsWith("http") ? entry.site : `https://${entry.site}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  useEffect(() => () => clearTimeout(clearTimer.current), []);

  // 3D tilt on mouse move
  const onMouseMove = (e) => {
    const el = cardRef.current; if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.transform = `perspective(900px) rotateX(${((e.clientY-r.top-r.height/2)/r.height)*-10}deg) rotateY(${((e.clientX-r.left-r.width/2)/r.width)*10}deg) translateZ(4px)`;
  };
  const onMouseLeave = () => { if(cardRef.current) cardRef.current.style.transform="perspective(900px) rotateX(0) rotateY(0) translateZ(0)"; };

  return (
    <div ref={cardRef} className="pw-card" onMouseMove={onMouseMove} onMouseLeave={onMouseLeave} style={{ position:"relative",overflow:"hidden" }}>
      <div style={{ position:"absolute",left:0,top:0,bottom:0,width:3,background:cat.color,borderRadius:"14px 0 0 14px",boxShadow:`0 0 12px ${cat.color}66` }}/>

      {/* Header */}
      <div style={{ display:"flex",alignItems:"center",gap:12,paddingLeft:8 }}>
        <Favicon site={entry.site}/>
        <div style={{ flex:1,minWidth:0 }}>
          <div style={{ fontFamily:"var(--ff-body)",fontWeight:600,color:"var(--t1)",fontSize:14,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{entry.site}</div>
          {entry.username
            ? <div style={{ fontFamily:"var(--ff-mono)",color:"var(--t3)",fontSize:11,marginTop:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{entry.username}</div>
            : <div style={{ fontSize:10,color:"var(--t4)",marginTop:2,fontStyle:"italic" }}>no username</div>
          }
        </div>
        <div style={{ display:"flex",gap:3,flexShrink:0,alignItems:"center" }}>
          {entry.username && (
            <button onClick={handleCopyUser} className="icon-btn" title="Copy username" style={copiedUser?{color:"var(--neo)"}:{}}>
              {copiedUser?<Check size={12}/>:<User size={12}/>}
            </button>
          )}
          <button onClick={handleVisit} className="icon-btn" title="Visit site"><ExternalLink size={12}/></button>
          <span style={{ fontSize:10,color:cat.color,background:`${cat.color}18`,borderRadius:5,padding:"2px 9px",border:`1px solid ${cat.color}33`,fontFamily:"var(--ff-body)",fontWeight:500,whiteSpace:"nowrap" }}>
            {entry.category||"Other"}
          </span>
        </div>
      </div>

      {/* Password row */}
      <div style={{ display:"flex",alignItems:"center",gap:8,marginTop:12,background:"var(--bg-input)",borderRadius:9,padding:"8px 12px",border:"1px solid var(--border-dim)" }}>
        <span style={{ flex:1,fontFamily:"var(--ff-mono)",fontSize:13,color:"var(--t2)",letterSpacing:visible?"0.06em":"0.22em",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",userSelect:visible?"text":"none" }}>
          {visible?(decryptedPw||"…"):"●●●●●●●●●●●"}
        </span>
        <button onClick={onToggle}    className="icon-btn" title={visible?"Hide":"Reveal"}>{visible?<EyeOff size={13}/>:<Eye size={13}/>}</button>
        <button onClick={handleCopyPw} className="icon-btn" title="Copy password (clears in 30s)" style={copiedPw?{color:"var(--neo)"}:{}}>{copiedPw?<Check size={13}/>:<Copy size={13}/>}</button>
      </div>

      {/* Footer */}
      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:10,paddingLeft:8 }}>
        <div style={{ display:"flex",alignItems:"center",gap:8,flexWrap:"wrap" }}>
          {decryptedPw
            ? <><div style={{ width:6,height:6,borderRadius:"50%",background:str.color,boxShadow:`0 0 6px ${str.color}`,flexShrink:0 }}/><span style={{ fontSize:10,color:"var(--t3)",fontFamily:"var(--ff-body)" }}>{str.label}</span></>
            : <span style={{ fontSize:10,color:"var(--t4)" }}>encrypted</span>
          }
          {hasNotes && <span style={{ fontSize:10,color:"var(--violet)",background:"var(--violet-dim)",borderRadius:4,padding:"1px 6px",border:"1px solid var(--violet-dim)",display:"inline-flex",alignItems:"center",gap:3 }}><StickyNote size={9}/> note</span>}
          {ageWarn   && <span style={{ fontSize:10,color:"var(--ember)",background:"var(--ember-dim)",borderRadius:4,padding:"1px 6px",border:"1px solid var(--ember-dim)" }}>⚠ aged</span>}
        </div>
        <div style={{ display:"flex",gap:4 }}>
          <button onClick={onEdit}   className="icon-btn" title="Edit"><Edit2  size={13}/></button>
          <button onClick={onDelete} className="icon-btn danger" title="Delete"><Trash2 size={13}/></button>
        </div>
      </div>
    </div>
  );
}
