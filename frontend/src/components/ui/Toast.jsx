import { CheckCircle, AlertTriangle, AlertCircle } from "lucide-react";
export default function Toast({ notif }) {
  if (!notif) return null;
  const MAP = {
    success:{ icon:<CheckCircle size={14}/>, color:"var(--neo)",    bg:"var(--neo-dim)"    },
    warning:{ icon:<AlertTriangle size={14}/>, color:"var(--ember)", bg:"var(--ember-dim)" },
    error:  { icon:<AlertCircle  size={14}/>, color:"var(--danger)", bg:"var(--danger-dim)"},
  };
  const { icon, color } = MAP[notif.type] || MAP.success;
  return (
    <div className="toast-in" style={{ position:"fixed",bottom:28,right:28,zIndex:9999,display:"flex",alignItems:"center",gap:10,background:"var(--bg-card)",border:`1px solid ${color}`,borderLeft:`3px solid ${color}`,borderRadius:11,padding:"12px 18px",boxShadow:`0 8px 32px rgba(0,0,0,.5),0 0 16px ${color}33`,color,fontFamily:"var(--ff-body)",fontSize:13,maxWidth:340 }}>
      {icon}<span style={{ color:"var(--t1)" }}>{notif.msg}</span>
    </div>
  );
}
