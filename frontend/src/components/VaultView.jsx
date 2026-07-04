import { useState } from "react";
import { Plus, Search, Users, Briefcase, TrendingUp, Globe } from "lucide-react";
import PasswordCard from "./PasswordCard";
import SkeletonCard from "./ui/SkeletonCard";
import EmptyState   from "./ui/EmptyState";

const CATS = [
  { id:"All",     color:"var(--cyber)",      Icon:null       },
  { id:"Social",  color:"var(--cat-social)", Icon:Users      },
  { id:"Work",    color:"var(--cat-work)",   Icon:Briefcase  },
  { id:"Finance", color:"var(--cat-finance)",Icon:TrendingUp },
  { id:"Other",   color:"var(--cat-other)",  Icon:Globe      },
];

export default function VaultView({ vault, decryptedPws, visiblePws, loading, onToggle, onCopy, onEdit, onDelete, onAdd }) {
  const [search,   setSearch]   = useState("");
  const [category, setCategory] = useState("All");

  const filtered = vault.filter(e => {
    const q = search.toLowerCase();
    return (!q || e.site.toLowerCase().includes(q) || (e.username||"").toLowerCase().includes(q)) &&
           (category === "All" || e.category === category);
  });

  return (
    <div style={{ padding:"0 28px 28px" }}>
      <div style={{ display:"flex",gap:10,marginBottom:16,alignItems:"center" }}>
        <div style={{ position:"relative",flex:1 }}>
          <Search size={13} color="var(--t3)" style={{ position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none" }}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search sites or usernames…" className="cave-input" style={{ paddingLeft:34 }}/>
        </div>
        <button onClick={onAdd} className="btn-primary" style={{ gap:6,padding:"10px 16px" }}><Plus size={14}/> Add</button>
      </div>

      <div style={{ display:"flex",gap:6,marginBottom:20,overflowX:"auto",paddingBottom:4 }}>
        {CATS.map(({ id, color, Icon }) => {
          const active = category === id;
          const count  = id==="All" ? vault.length : vault.filter(e=>e.category===id).length;
          return (
            <button key={id} onClick={()=>setCategory(id)} style={{ flexShrink:0,padding:"6px 14px",borderRadius:20,border:`1px solid ${active?color:"var(--border-dim)"}`,background:active?`${color}18`:"transparent",color:active?color:"var(--t3)",cursor:"pointer",fontSize:11,fontFamily:"var(--ff-body)",fontWeight:active?600:400,transition:"all 0.2s",display:"flex",alignItems:"center",gap:5,boxShadow:active?`0 0 12px ${color}44`:"none" }}>
              {Icon&&<Icon size={10}/>} {id}
              <span style={{ background:active?`${color}22`:"var(--bg-input)",borderRadius:8,padding:"0 5px",fontSize:10,color:active?color:"var(--t3)" }}>{count}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div style={{ display:"flex",flexDirection:"column",gap:10 }}>{[...Array(4)].map((_,i)=><SkeletonCard key={i}/>)}</div>
      ) : filtered.length===0 && !search && category==="All" ? (
        <EmptyState onAdd={onAdd}/>
      ) : filtered.length===0 ? (
        <div style={{ textAlign:"center",padding:"64px 0" }}>
          <Search size={32} style={{ display:"block",margin:"0 auto 14px",color:"var(--t4)" }}/>
          <p style={{ color:"var(--t3)",fontFamily:"var(--ff-body)",fontSize:13 }}>No entries match your search</p>
        </div>
      ) : (
        <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
          {filtered.map(entry=>(
            <PasswordCard key={entry._id||entry.id} entry={entry}
              decryptedPw={decryptedPws[entry._id||entry.id]}
              visible={visiblePws[entry._id||entry.id]}
              onToggle={()=>onToggle(entry)} onCopy={()=>onCopy(entry)}
              onEdit={()=>onEdit(entry)} onDelete={()=>onDelete(entry._id||entry.id)}/>
          ))}
        </div>
      )}
    </div>
  );
}
