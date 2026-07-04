import { useState } from "react";
import { Globe } from "lucide-react";
export default function Favicon({ site }) {
  const [err, setErr] = useState(false);
  const domain = (site||"").replace(/https?:\/\//i,"").split("/")[0];
  if (err || !domain) return (
    <div style={{ width:28,height:28,borderRadius:6,background:"var(--bg-input)",border:"1px solid var(--border-dim)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
      <Globe size={13} color="var(--t3)"/>
    </div>
  );
  return <img src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`} onError={()=>setErr(true)} style={{ width:28,height:28,borderRadius:6,objectFit:"contain",background:"var(--bg-input)",flexShrink:0,border:"1px solid var(--border-dim)" }} alt=""/>;
}
