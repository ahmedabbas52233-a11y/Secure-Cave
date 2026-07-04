import { Trash2, X, AlertTriangle } from "lucide-react";
export default function DeleteModal({ onConfirm, onCancel }) {
  return (
    <div className="modal-bg" onClick={onCancel}>
      <div className="modal-box" onClick={e=>e.stopPropagation()} style={{ maxWidth:360 }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20 }}>
          <div style={{ display:"flex",alignItems:"center",gap:12 }}>
            <div style={{ width:40,height:40,borderRadius:10,background:"var(--danger-dim)",border:"1px solid var(--danger)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
              <Trash2 size={17} color="var(--danger)"/>
            </div>
            <div>
              <div style={{ fontFamily:"var(--ff-head)",color:"var(--t1)",fontSize:14,fontWeight:700,letterSpacing:"0.06em" }}>DELETE ENTRY</div>
              <div style={{ color:"var(--t3)",fontSize:12,marginTop:2 }}>Cannot be undone</div>
            </div>
          </div>
          <button onClick={onCancel} className="icon-btn"><X size={15}/></button>
        </div>
        <div style={{ background:"var(--danger-dim)",border:"1px solid var(--danger)",borderRadius:10,padding:"12px 16px",marginBottom:20,display:"flex",alignItems:"flex-start",gap:10 }}>
          <AlertTriangle size={14} color="var(--danger)" style={{ flexShrink:0,marginTop:1 }}/>
          <p style={{ color:"var(--t2)",fontSize:13,lineHeight:1.6,margin:0 }}>This entry will be permanently deleted. Encrypted data is removed from the server immediately.</p>
        </div>
        <div style={{ display:"flex",gap:10 }}>
          <button onClick={onCancel} className="btn-ghost" style={{ flex:1,justifyContent:"center" }}>Keep It</button>
          <button onClick={onConfirm} style={{ flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:6,background:"var(--danger)",border:"none",color:"white",borderRadius:10,padding:"10px 0",cursor:"pointer",fontFamily:"var(--ff-body)",fontSize:13,fontWeight:700,transition:"all 0.2s",boxShadow:"0 4px 18px var(--danger-dim)" }}>
            <Trash2 size={13}/> Delete
          </button>
        </div>
      </div>
    </div>
  );
}
