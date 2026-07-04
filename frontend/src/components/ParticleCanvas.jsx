import { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

export default function ParticleCanvas() {
  const canvasRef = useRef(null);
  const { theme } = useTheme();
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    const isDark  = theme === "dark";
    const pColor  = isDark ? "0,245,255" : "0,100,180";
    const lAlpha  = isDark ? 0.12 : 0.07;
    const pAlpha  = isDark ? 0.45 : 0.28;
    const resize  = () => { canvas.width=window.innerWidth; canvas.height=window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    const N = Math.min(Math.floor((window.innerWidth*window.innerHeight)/14000), 90);
    const P = Array.from({length:N},()=>({ x:Math.random()*canvas.width,y:Math.random()*canvas.height,vx:(Math.random()-.5)*.28,vy:(Math.random()-.5)*.28,r:Math.random()*1.4+.4,a:Math.random()*.5+.1 }));
    const loop = () => {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      for(let i=0;i<P.length;i++){
        const p=P[i];
        for(let j=i+1;j<P.length;j++){
          const q=P[j],dx=p.x-q.x,dy=p.y-q.y,d=Math.sqrt(dx*dx+dy*dy);
          if(d<130){ ctx.beginPath(); ctx.strokeStyle=`rgba(${pColor},${lAlpha*(1-d/130)})`; ctx.lineWidth=.6; ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke(); }
        }
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>canvas.width)p.vx*=-1;
        if(p.y<0||p.y>canvas.height)p.vy*=-1;
        ctx.beginPath(); ctx.fillStyle=`rgba(${pColor},${p.a*pAlpha})`; ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
      }
      animId=requestAnimationFrame(loop);
    };
    loop();
    return () => { window.removeEventListener("resize",resize); cancelAnimationFrame(animId); };
  }, [theme, prefersReduced]);

  if (prefersReduced) return null;
  return <canvas ref={canvasRef} aria-hidden="true" style={{ position:"fixed",inset:0,zIndex:0,pointerEvents:"none",opacity:.8 }}/>;
}
