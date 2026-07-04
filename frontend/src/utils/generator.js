const SETS = { upper:"ABCDEFGHIJKLMNOPQRSTUVWXYZ", lower:"abcdefghijklmnopqrstuvwxyz", nums:"0123456789", syms:"!@#$%^&*()_+-=[]{}|;:,.<>?" };
export function generatePassword(length = 16, opts = { upper:true, lower:true, nums:true, syms:true }) {
  const pool = Object.entries(opts).filter(([,v])=>v).map(([k])=>SETS[k]).join("");
  if (!pool) return "";
  const arr = new Uint32Array(length);
  crypto.getRandomValues(arr);
  return Array.from(arr, n => pool[n % pool.length]).join("");
}
