import { useEffect, useRef, useCallback } from "react";
const EVENTS = ["mousemove","keydown","click","touchstart","scroll"];
export function useAutoLock(onLock, timeoutMs) {
  const lockRef  = useRef(onLock);
  const timerRef = useRef(null);
  useEffect(() => { lockRef.current = onLock; }, [onLock]);
  const reset = useCallback(() => {
    clearTimeout(timerRef.current);
    if (timeoutMs > 0) timerRef.current = setTimeout(() => lockRef.current?.(), timeoutMs);
  }, [timeoutMs]);
  useEffect(() => {
    if (!timeoutMs) return;
    EVENTS.forEach(e => window.addEventListener(e, reset, { passive:true }));
    reset();
    const onVis = () => { if (document.hidden) lockRef.current?.(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { clearTimeout(timerRef.current); EVENTS.forEach(e => window.removeEventListener(e, reset)); document.removeEventListener("visibilitychange", onVis); };
  }, [timeoutMs, reset]);
}
