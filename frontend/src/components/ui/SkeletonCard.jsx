export default function SkeletonCard() {
  return (
    <div className="glass-card" style={{ padding:"16px 18px",display:"flex",gap:14,alignItems:"center",overflow:"hidden",position:"relative" }}>
      <div style={{ position:"absolute",left:0,right:0,height:2,background:"linear-gradient(90deg,transparent,var(--cyber-dim),transparent)",animation:"scanLine 2s linear infinite",top:0 }}/>
      <div className="skel" style={{ width:28,height:28,borderRadius:6,flexShrink:0 }}/>
      <div style={{ flex:1 }}>
        <div className="skel" style={{ width:"40%",height:12,borderRadius:4,marginBottom:8 }}/>
        <div className="skel" style={{ width:"60%",height:10,borderRadius:4 }}/>
      </div>
      <div className="skel" style={{ width:60,height:20,borderRadius:8 }}/>
    </div>
  );
}
