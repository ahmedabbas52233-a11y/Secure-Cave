const PBKDF2_ITER       = 120_000;
const VERIFIER_CONSTANT = "SC_VAULT_VERIFIED_V2";

// FIX: user-specific salt — two users with same password now derive different keys
function makeSalt(email) { return `SC_v2_${email.toLowerCase().trim()}`; }

export async function deriveKey(masterPassword, email) {
  const enc  = new TextEncoder();
  const base = await crypto.subtle.importKey("raw", enc.encode(masterPassword), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name:"PBKDF2", salt:enc.encode(makeSalt(email)), iterations:PBKDF2_ITER, hash:"SHA-256" },
    base, { name:"AES-GCM", length:256 }, false, ["encrypt","decrypt"]
  );
}

export async function encryptText(plaintext, key) {
  const enc = new TextEncoder();
  const iv  = crypto.getRandomValues(new Uint8Array(12));
  const buf = await crypto.subtle.encrypt({ name:"AES-GCM", iv }, key, enc.encode(plaintext));
  return {
    ciphertext: btoa(String.fromCharCode(...new Uint8Array(buf))),
    iv:         btoa(String.fromCharCode(...iv)),
  };
}

export async function decryptText(ciphertext, ivB64, key) {
  try {
    const data = Uint8Array.from(atob(ciphertext), c => c.charCodeAt(0));
    const iv   = Uint8Array.from(atob(ivB64),      c => c.charCodeAt(0));
    const buf  = await crypto.subtle.decrypt({ name:"AES-GCM", iv }, key, data);
    return new TextDecoder().decode(buf);
  } catch { return ""; }
}

function vKey(email) { return `sc_verifier_${email.toLowerCase().trim()}`; }

export async function checkVerifier(key, email) {
  const stored = localStorage.getItem(vKey(email));
  if (!stored) return "none";
  try {
    const { ciphertext, iv } = JSON.parse(stored);
    return (await decryptText(ciphertext, iv, key)) === VERIFIER_CONSTANT ? "ok" : "wrong";
  } catch { return "wrong"; }
}

export async function storeVerifier(key, email) {
  const enc = await encryptText(VERIFIER_CONSTANT, key);
  localStorage.setItem(vKey(email), JSON.stringify(enc));
}

export function clearVerifier(email) {
  if (email) localStorage.removeItem(vKey(email));
}
