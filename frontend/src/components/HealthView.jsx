import { useState } from "react";
import { AlertTriangle, RefreshCw, Clock, Layers, CheckCircle, Lock, ScanLine } from "lucide-react";
import { analyzeStrength } from "../utils/strength";

const ISSUE = { weak:{color:"var(--danger)",Icon:AlertTriangle}, reused:{color:"var(--ember)",Icon:RefreshCw}, old:{color:"var(--gold)",Icon:Clock} };

export default function HealthView({ vault, decryptedPws, onEditById, onRevealAll }) {
  const [scanning, setScanning] = useState(false);

  const pwCount = {};
  Object.values(decryptedPws).forEach(p => { if(p) pwCount[p]=(pwCount[p]||0)+1; });

  const AGE = 90*86_400_000;
  let weak=0,reused=0,old=0;
  const issues = [];
  vault.forEach(e => {
    const id=e._id||e.id, pw=decryptedPws[id]||"", str=analyzeStrength(pw);
    if(pw&&str.score<=2)            { weak++;   issues.push({id,site:e.site,type:"weak",  msg:`Weak (${str.label})`}); }
    if(pw&&pwCount[pw]>1)           { reused++; issues.push({id,site:e.site,type:"reused",msg:"Reused across sites"}); }
    const d=e.updatedAt||e.createdAt;
    if(d&&(Date.now()-new Date(d))>AGE){ old++;  issues.push({id,site:e.site,type:"old",  msg:"Not updated in 90+ days"}); }
  });

  const total     = vault.length;
  const decrypted = Object.keys(decryptedPws).filter(k=>decryptedPws[k]).length;
  const unscanned = total - decrypted;
  const score     = total===0?100:Math.max(0,Math.round(100-(issues.length/Math.max(total*3,1))*100));
  const scoreColor = score>=80?"var(--neo)":score>=50?"var(--ember)":"var(--danger)";
  const circ=2*Math.PI*46, dash=(score/100)*circ;

  const handleScanAll = async () => {
    setScanning(true);
    await onRevealAll();
    setScanning(false);
  };

  return (
    <div style={{ padding:"0 28px 28px" }}>
      <div style={{ display:"flex",gap:28,marginBottom:28,flexWrap:"wrap",alignItems:"center" }}>
        <div style={{ position:"relative",flexShrink:0 }}>
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="46" fill="none" stroke="var(--border)" strokeWidth="8"/>
            <circle cx="60" cy="60" r="46" fill="none" stroke={scoreColor} strokeWidth="8"
              strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" transform="rotate(-90 60 60)"
              style={{ transition:"stroke-dasharray 1.2s ease,stroke 0.4s",filter:`drop-shadow(0 0 8px ${scoreColor})` }}/>
          </svg>
          <div style={{ position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center" }}>
            <span style={{ fontFamily:"var(--ff-head)",fontSize:28,fontWeight:700,color:scoreColor,lineHeight:1 }}>{score}</span>
            <span style={{ fontSize:10,color:"var(--t3)",marginTop:2 }}>/ 100</span>
          </div>
        </div>

        <div style={{ flex:1,minWidth:200 }}>
          <h3 style={{ fontFamily:"var(--ff-head)",color:"var(--t1)",fontSize:15,fontWeight:700,margin:"0 0 8px",letterSpacing:"0.08em" }}>VAULT HEALTH</h3>
          <p style={{ color:"var(--t2)",fontSize:13,lineHeight:1.6,margin:"0 0 12px" }}>
            {score>=80?"All systems secured.":score>=50?"Some vulnerabilities detected.":"Critical — action required."}
          </p>
          {unscanned>0 && (
            <div style={{ display:"flex",alignItems:"center",gap:10,padding:"10px 14px",background:"var(--cyber-dim)",border:"1px solid var(--border)",borderRadius:10 }}>
              <Lock size={12} color="var(--cyber)"/>
              <span style={{ fontSize:12,color:"var(--t2)",flex:1 }}>{unscanned} of {total} {unscanned===1?"entry":"entries"} not yet scanned</span>
              <button onClick={handleScanAll} disabled={scanning} className="btn-cyber" style={{ padding:"5px 14px",fontSize:11,gap:5,flexShrink:0 }}>
                {scanning?<><RefreshCw size={11} className="spin"/> Scanning…</>:<><ScanLine size={11}/> Scan All</>}
              </button>
            </div>
          )}
        </div>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:24 }}>
        {[{label:"Weak",val:weak,color:"var(--danger)",Icon:AlertTriangle},{label:"Reused",val:reused,color:"var(--ember)",Icon:RefreshCw},{label:"Aged 90d",val:old,color:"var(--gold)",Icon:Clock},{label:"Total",val:total,color:"var(--violet)",Icon:Layers}]
          .map(({label,val,color,Icon})=>(
            <div key={label} className="glass-card" style={{ padding:"16px 10px",textAlign:"center",border:`1px solid ${color}22` }}>
              <Icon size={16} color={color} style={{ margin:"0 auto 8px",display:"block",filter:`drop-shadow(0 0 6px ${color})` }}/>
              <div style={{ fontFamily:"var(--ff-head)",fontSize:24,fontWeight:700,color,lineHeight:1 }}>{val}</div>
              <div style={{ fontSize:10,color:"var(--t3)",marginTop:4,fontFamily:"var(--ff-body)" }}>{label}</div>
            </div>
          ))}
      </div>

      {issues.length>0 ? (
        <>
          <div style={{ fontFamily:"var(--ff-body)",color:"var(--t1)",fontSize:13,marginBottom:12,fontWeight:600,display:"flex",alignItems:"center",gap:8 }}>
            <AlertTriangle size={14} color="var(--ember)"/> {issues.length} Issue{issues.length!==1?"s":""} Found
          </div>
          <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
            {issues.map((iss,i)=>{const {color,Icon}=ISSUE[iss.type]; return (
              <div key={i} className="glass-card" style={{ display:"flex",alignItems:"center",gap:14,padding:"12px 16px",border:`1px solid ${color}22` }}>
                <Icon size={14} color={color} style={{ flexShrink:0 }}/>
                <div style={{ flex:1,minWidth:0 }}>
                  <div style={{ fontFamily:"var(--ff-body)",fontSize:13,fontWeight:600,color:"var(--t1)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{iss.site}</div>
                  <div style={{ fontSize:11,color:"var(--t3)",marginTop:2 }}>{iss.msg}</div>
                </div>
                <button onClick={()=>onEditById(iss.id)} style={{ background:"var(--cyber-dim)",border:"1px solid var(--border)",borderRadius:7,padding:"5px 12px",cursor:"pointer",color:"var(--cyber)",fontSize:11,fontFamily:"var(--ff-body)",fontWeight:600,flexShrink:0,whiteSpace:"nowrap",transition:"all 0.2s" }}>Fix →</button>
              </div>
            );})}
          </div>
        </>
      ) : total>0 ? (
        <div style={{ textAlign:"center",padding:"24px 0",color:"var(--neo)",fontFamily:"var(--ff-body)",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center",gap:10 }}>
          <CheckCircle size={18} style={{ filter:"drop-shadow(0 0 8px var(--neo))" }}/>
          {unscanned>0?"No issues in scanned entries":"No issues detected — vault secure"}
        </div>
      ) : (
        <div style={{ textAlign:"center",padding:"24px 0",color:"var(--t3)",fontFamily:"var(--ff-body)",fontSize:13 }}>Add passwords to begin analysis</div>
      )}
    </div>
  );
}
