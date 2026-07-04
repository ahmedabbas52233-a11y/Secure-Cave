export default function EmptyState({ onAdd }) {
  return (
    <div style={{ display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"64px 20px",gap:20 }}>
      <svg width="110" height="90" viewBox="0 0 110 90" fill="none">
        <ellipse cx="55" cy="80" rx="45" ry="7" fill="var(--cyber-dim)" opacity=".5"/>
        <rect x="18" y="20" width="74" height="52" rx="6" fill="var(--bg-card)" stroke="var(--border)" strokeWidth="1.5"/>
        <rect x="28" y="32" width="54" height="6" rx="3" fill="var(--border-dim)"/>
        <rect x="28" y="44" width="38" height="6" rx="3" fill="var(--border-dim)"/>
        <rect x="28" y="56" width="46" height="6" rx="3" fill="var(--border-dim)"/>
        <circle cx="88" cy="22" r="14" fill="var(--bg-card)" stroke="var(--cyber)" strokeWidth="1.5"/>
        <line x1="88" y1="16" x2="88" y2="22" stroke="var(--cyber)" strokeWidth="2" strokeLinecap="round"/>
        <line x1="88" y1="22" x2="93" y2="27" stroke="var(--cyber)" strokeWidth="2" strokeLinecap="round"/>
      </svg>
      <div style={{ textAlign:"center" }}>
        <p style={{ fontFamily:"var(--ff-head)",color:"var(--t2)",fontSize:13,marginBottom:6,letterSpacing:"0.08em" }}>VAULT IS EMPTY</p>
        <p style={{ color:"var(--t3)",fontSize:12,fontFamily:"var(--ff-body)" }}>Add your first secret to get started.</p>
      </div>
      <button onClick={onAdd} className="btn-primary">+ Add First Entry</button>
    </div>
  );
}
