import { useState } from "react";
import { Key, X, Eye, EyeOff, Zap, RefreshCw, Check, AlertTriangle, CheckCircle, WifiOff, BookOpen, StickyNote } from "lucide-react";
import StrengthBar from "../ui/StrengthBar";
import { generatePassword }   from "../../utils/generator";
import { generatePassphrase } from "../../utils/passphrase";
import { checkBreach }        from "../../utils/breach";

const CAT_COLOR = { Social:"var(--cat-social)", Work:"var(--cat-work)", Finance:"var(--cat-finance)", Other:"var(--cat-other)" };
const CAT_ICON  = { Social:"👥", Work:"💼", Finance:"💰", Other:"🌐" };
const SEPS      = ["-"," ",".",  "_"];

export default function EntryModal({ mode, form, setForm, onSave, onCancel }) {
  const [showPw,    setShowPw]    = useState(false);
  const [errors,    setErrors]    = useState({});
  const [genOpen,   setGenOpen]   = useState(false);
  const [forgeTab,  setForgeTab]  = useState("password");
  const [genLen,    setGenLen]    = useState(16);
  const [genOpts,   setGenOpts]   = useState({ upper:true, lower:true, nums:true, syms:true });
  const [wordCount, setWordCount] = useState(5);
  const [sep,       setSep]       = useState("-");
  const [preview,   setPreview]   = useState("");
  const [breach,    setBreach]    = useState(null);
  const [breachErr, setBreachErr] = useState("");

  const validate = () => {
    const e = {};
    if (!form.site?.trim())     e.site     = "Site is required";
    if (!form.password?.trim()) e.password = "Password is required";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleBreach = async () => {
    if (!form.password) return;
    setBreach("checking"); setBreachErr("");
    try { setBreach({ count: await checkBreach(form.password) }); }
    catch { setBreach(null); setBreachErr("Could not reach HIBP — check connection"); }
  };

  const roll = () => setPreview(
    forgeTab === "password"
      ? generatePassword(genLen, genOpts)
      : generatePassphrase(wordCount, sep)
  );

  const lbl = { display:"block", fontSize:10, color:"var(--t3)", textTransform:"uppercase", letterSpacing:"0.12em", marginBottom:7, fontFamily:"var(--ff-body)" };

  return (
    <div className="modal-bg" onClick={onCancel}>
      <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth:480 }}>

        {/* Header */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:38,height:38,borderRadius:9,background:"var(--violet-dim)",border:"1px solid var(--violet)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"var(--glow-violet)" }}>
              <Key size={16} color="var(--violet)"/>
            </div>
            <span style={{ fontFamily:"var(--ff-head)",color:"var(--t1)",fontSize:13,fontWeight:700,letterSpacing:"0.08em" }}>
              {mode === "add" ? "NEW SECRET" : "EDIT SECRET"}
            </span>
          </div>
          <button onClick={onCancel} className="icon-btn"><X size={16}/></button>
        </div>

        {/* Site */}
        <div style={{ marginBottom:14 }}>
          <label style={lbl}>Website / App</label>
          <input value={form.site||""} onChange={e=>setForm(f=>({...f,site:e.target.value}))}
            placeholder="github.com" className={`cave-input${errors.site?" error":""}`}/>
          {errors.site && <div style={{ color:"var(--danger)",fontSize:11,marginTop:4 }}>{errors.site}</div>}
        </div>

        {/* Username */}
        <div style={{ marginBottom:14 }}>
          <label style={lbl}>Username / Email <span style={{ color:"var(--t4)",fontWeight:400,textTransform:"none",letterSpacing:0 }}>(optional)</span></label>
          <input value={form.username||""} onChange={e=>setForm(f=>({...f,username:e.target.value}))}
            placeholder="user@example.com" className="cave-input"/>
        </div>

        {/* Password */}
        <div style={{ marginBottom:8 }}>
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:7 }}>
            <label style={{ ...lbl,margin:0 }}>Password</label>
            <button onClick={()=>{setGenOpen(g=>!g);setPreview("");}}
              style={{ background:"none",border:"none",cursor:"pointer",color:"var(--cyber)",fontSize:11,fontFamily:"var(--ff-body)",display:"flex",alignItems:"center",gap:4,fontWeight:600 }}>
              <Zap size={11}/> {genOpen?"Hide":"Forge"}
            </button>
          </div>
          <div style={{ position:"relative" }}>
            <input type={showPw?"text":"password"} value={form.password||""}
              onChange={e=>setForm(f=>({...f,password:e.target.value}))}
              placeholder="Enter or forge a password"
              className={`cave-input${errors.password?" error":""}`}
              style={{ paddingRight:44,fontFamily:"var(--ff-mono)" }}/>
            <button onClick={()=>setShowPw(v=>!v)}
              style={{ position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--t3)",display:"flex",padding:4 }}>
              {showPw?<EyeOff size={14}/>:<Eye size={14}/>}
            </button>
          </div>
          {errors.password && <div style={{ color:"var(--danger)",fontSize:11,marginTop:4 }}>{errors.password}</div>}
          <StrengthBar password={form.password||""}/>
        </div>

        {/* Password Forge */}
        {genOpen && (
          <div className="glass-card" style={{ padding:14,marginBottom:14 }}>
            {/* Tabs */}
            <div style={{ display:"flex",background:"var(--bg-input)",borderRadius:8,padding:3,marginBottom:12,gap:3 }}>
              {[["password",<Zap size={11}/>,"Password"],["passphrase",<BookOpen size={11}/>,"Passphrase"]].map(([id,icon,lbl2])=>(
                <button key={id} onClick={()=>{setForgeTab(id);setPreview("");}}
                  style={{ flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:5,padding:"6px 0",borderRadius:6,border:"none",cursor:"pointer",background:forgeTab===id?"var(--cyber-dim)":"transparent",color:forgeTab===id?"var(--cyber)":"var(--t3)",fontFamily:"var(--ff-body)",fontSize:11,fontWeight:forgeTab===id?600:400,transition:"all 0.2s",boxShadow:forgeTab===id?"var(--glow-cyber)":"none" }}>
                  {icon} {lbl2}
                </button>
              ))}
            </div>

            {forgeTab === "password" ? (
              <>
                <div style={{ marginBottom:10 }}>
                  <div style={{ display:"flex",justifyContent:"space-between",marginBottom:5 }}>
                    <span style={{ fontSize:11,color:"var(--t3)" }}>Length</span>
                    <span style={{ fontSize:11,color:"var(--cyber)",fontFamily:"var(--ff-mono)",fontWeight:600 }}>{genLen}</span>
                  </div>
                  <input type="range" min={8} max={32} value={genLen} onChange={e=>setGenLen(+e.target.value)}/>
                </div>
                <div style={{ display:"flex",gap:14,flexWrap:"wrap",marginBottom:12 }}>
                  {[["upper","A–Z"],["lower","a–z"],["nums","0–9"],["syms","!@#"]].map(([k,l])=>(
                    <label key={k} style={{ display:"flex",alignItems:"center",gap:5,cursor:"pointer",fontSize:11,color:genOpts[k]?"var(--t1)":"var(--t3)" }}>
                      <input type="checkbox" checked={genOpts[k]} onChange={e=>setGenOpts(o=>({...o,[k]:e.target.checked}))}/> {l}
                    </label>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div style={{ marginBottom:10 }}>
                  <div style={{ display:"flex",justifyContent:"space-between",marginBottom:5 }}>
                    <span style={{ fontSize:11,color:"var(--t3)" }}>Words</span>
                    <span style={{ fontSize:11,color:"var(--cyber)",fontFamily:"var(--ff-mono)",fontWeight:600 }}>{wordCount}</span>
                  </div>
                  <input type="range" min={3} max={8} value={wordCount} onChange={e=>setWordCount(+e.target.value)}/>
                </div>
                <div style={{ display:"flex",gap:8,marginBottom:12,alignItems:"center" }}>
                  <span style={{ fontSize:11,color:"var(--t3)" }}>Separator</span>
                  {SEPS.map(s=>(
                    <button key={s} onClick={()=>setSep(s)}
                      style={{ width:30,height:26,borderRadius:6,border:`1px solid ${sep===s?"var(--cyber)":"var(--border)"}`,background:sep===s?"var(--cyber-dim)":"transparent",color:sep===s?"var(--cyber)":"var(--t3)",cursor:"pointer",fontFamily:"var(--ff-mono)",fontSize:13,display:"flex",alignItems:"center",justifyContent:"center" }}>
                      {s===" "?"·":s}
                    </button>
                  ))}
                  <span style={{ fontSize:10,color:"var(--t4)" }}>~{Math.floor(wordCount*Math.log2(256))} bits</span>
                </div>
              </>
            )}

            {preview && (
              <div style={{ background:"var(--bg-input)",border:"1px solid var(--border)",borderRadius:8,padding:"10px 12px",marginBottom:10,fontFamily:"var(--ff-mono)",fontSize:12,color:"var(--cyber)",wordBreak:"break-all" }}>
                {preview}
              </div>
            )}
            <div style={{ display:"flex",gap:8 }}>
              <button onClick={roll} className="btn-ghost" style={{ flex:1,justifyContent:"center" }}><RefreshCw size={12}/> Roll</button>
              {preview && (
                <button onClick={()=>{setForm(f=>({...f,password:preview}));setGenOpen(false);setPreview("");}}
                  className="btn-primary" style={{ flex:1,justifyContent:"center" }}>
                  <Check size={12}/> Use This
                </button>
              )}
            </div>
          </div>
        )}

        {/* HIBP Breach Check */}
        <div style={{ marginBottom:14 }}>
          <button onClick={handleBreach} disabled={!form.password||breach==="checking"}
            style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:6,width:"100%",background:"none",border:"1px solid var(--border)",borderRadius:9,padding:"8px 14px",cursor:form.password?"pointer":"not-allowed",color:"var(--t2)",fontSize:12,fontFamily:"var(--ff-body)",opacity:form.password?1:0.4,transition:"all 0.2s" }}>
            {breach==="checking"?<><RefreshCw size={12} className="spin"/> Checking…</>:<><AlertTriangle size={12}/> Check Data Breaches</>}
          </button>
          {breach && breach!=="checking" && (
            <div style={{ marginTop:8,padding:"8px 12px",borderRadius:8,background:breach.count>0?"var(--danger-dim)":"var(--neo-dim)",border:`1px solid ${breach.count>0?"var(--danger)":"var(--neo)"}`,display:"flex",alignItems:"center",gap:8,fontSize:12,color:breach.count>0?"var(--danger)":"var(--neo)" }}>
              {breach.count>0?<AlertTriangle size={13}/>:<CheckCircle size={13}/>}
              {breach.count>0?`Found ${breach.count.toLocaleString()}× in known breaches!`:"Not found in known breaches ✓"}
            </div>
          )}
          {breachErr && <div style={{ marginTop:6,fontSize:11,color:"var(--ember)",display:"flex",gap:5 }}><WifiOff size={11}/>{breachErr}</div>}
        </div>

        {/* Encrypted Notes */}
        <div style={{ marginBottom:14 }}>
          <label style={{ ...lbl, display:"flex", alignItems:"center", gap:6 }}>
            <StickyNote size={11}/> Encrypted Notes
            <span style={{ color:"var(--t4)",fontWeight:400,textTransform:"none",letterSpacing:0 }}>(optional)</span>
          </label>
          <textarea
            value={form.notes||""}
            onChange={e=>setForm(f=>({...f,notes:e.target.value}))}
            placeholder="PINs, backup codes, security questions — all encrypted the same way as your password…"
            className="cave-input"
            rows={3}
            style={{ resize:"vertical",fontFamily:"var(--ff-body)",lineHeight:1.6 }}
          />
        </div>

        {/* Category */}
        <div style={{ marginBottom:22 }}>
          <label style={lbl}>Category</label>
          <div style={{ display:"flex",gap:8 }}>
            {["Social","Work","Finance","Other"].map(cat => {
              const active = form.category===cat;
              const col    = CAT_COLOR[cat];
              return (
                <button key={cat} onClick={()=>setForm(f=>({...f,category:cat}))}
                  style={{ flex:1,padding:"8px 4px",borderRadius:9,border:`1px solid ${active?col:"var(--border)"}`,background:active?`${col}18`:"transparent",color:active?col:"var(--t3)",cursor:"pointer",fontSize:11,fontFamily:"var(--ff-body)",fontWeight:active?600:400,transition:"all 0.2s",boxShadow:active?`0 0 10px ${col}44`:"none" }}>
                  {CAT_ICON[cat]} {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display:"flex",gap:10 }}>
          <button onClick={onCancel} className="btn-ghost" style={{ flex:1,justifyContent:"center" }}>Cancel</button>
          <button onClick={()=>validate()&&onSave()} className="btn-primary" style={{ flex:2,justifyContent:"center" }}>
            {mode==="add"?"Save Secret":"Update Secret"}
          </button>
        </div>
      </div>
    </div>
  );
}
