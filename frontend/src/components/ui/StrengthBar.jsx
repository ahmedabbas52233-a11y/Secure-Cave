import { analyzeStrength } from "../../utils/strength";
export default function StrengthBar({ password }) {
  const { score, label, color } = analyzeStrength(password);
  return (
    <div style={{ marginTop:6 }}>
      <div style={{ display:"flex",gap:4,marginBottom:4 }}>
        {[1,2,3,4,5].map(i=>(
          <div key={i} style={{ flex:1,height:3,borderRadius:2,background:i<=score?color:"var(--border-dim)",transition:"background 0.3s",boxShadow:i<=score?`0 0 6px ${color}66`:undefined }}/>
        ))}
      </div>
      {password && <div style={{ fontSize:10,color,fontFamily:"var(--ff-mono)",filter:`drop-shadow(0 0 4px ${color})` }}>{label}</div>}
    </div>
  );
}
