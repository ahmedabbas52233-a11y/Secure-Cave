import { Component } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error("Secure Cave caught:", error, info); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ minHeight:"100vh", background:"var(--bg-void)", display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
        <div style={{ maxWidth:420, textAlign:"center" }}>
          <div style={{ width:64, height:64, borderRadius:"50%", background:"var(--danger-dim)", border:"1px solid var(--danger)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 20px", boxShadow:"0 0 24px var(--danger)" }}>
            <AlertTriangle size={28} color="var(--danger)"/>
          </div>
          <h2 style={{ fontFamily:"var(--ff-head)", color:"var(--t1)", fontSize:16, letterSpacing:"0.08em", marginBottom:10 }}>SOMETHING WENT WRONG</h2>
          <p style={{ color:"var(--t3)", fontSize:13, fontFamily:"var(--ff-body)", lineHeight:1.7, marginBottom:6 }}>An unexpected error crashed this component.</p>
          <p style={{ color:"var(--t4)", fontSize:11, fontFamily:"var(--ff-mono)", marginBottom:24, wordBreak:"break-all" }}>{this.state.error?.message}</p>
          <button onClick={() => window.location.reload()} className="btn-primary" style={{ margin:"0 auto" }}>
            <RefreshCw size={14}/> Reload App
          </button>
        </div>
      </div>
    );
  }
}
