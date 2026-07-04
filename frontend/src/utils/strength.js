const LEVELS = [
  null,
  { score:1, label:"Very Weak",   color:"var(--danger)" },
  { score:2, label:"Weak",        color:"var(--ember)"  },
  { score:3, label:"Fair",        color:"var(--gold)"   },
  { score:4, label:"Strong",      color:"var(--neo)"    },
  { score:5, label:"Very Strong", color:"var(--cyber)"  },
];
export function analyzeStrength(pw) {
  if (!pw) return { score:0, label:"", color:"var(--border)" };
  let s = 0;
  if (pw.length >= 8)  s++;
  if (pw.length >= 12) s++;
  if (pw.length >= 16) s++;
  if (/[a-z]/.test(pw))          s++;
  if (/[A-Z]/.test(pw))          s++;
  if (/[0-9]/.test(pw))          s++;
  if (/[^a-zA-Z0-9]/.test(pw))  s++;
  return LEVELS[s<=2?1:s<=3?2:s<=4?3:s<=5?4:5];
}
