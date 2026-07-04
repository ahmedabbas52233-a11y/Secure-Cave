async function hmacSHA1(key, data) {
  const k = await crypto.subtle.importKey("raw", key, { name:"HMAC", hash:"SHA-1" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, data));
}
function base32Decode(s) {
  const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  s = s.replace(/=+$/, "").toUpperCase();
  let bits = 0, val = 0;
  const out = [];
  for (const c of s) {
    const idx = CHARS.indexOf(c);
    if (idx === -1) continue;
    val = (val << 5) | idx; bits += 5;
    if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; }
  }
  return new Uint8Array(out);
}
export async function generateTOTP(secret, period = 30, digits = 6) {
  const key   = base32Decode(secret);
  const time  = Math.floor(Date.now() / 1000 / period);
  const msg   = new Uint8Array(8);
  new DataView(msg.buffer).setBigUint64(0, BigInt(time));
  const hash  = await hmacSHA1(key, msg);
  const off   = hash[19] & 0xf;
  const code  = ((hash[off]&0x7f)<<24|(hash[off+1]&0xff)<<16|(hash[off+2]&0xff)<<8|(hash[off+3]&0xff)) % 10**digits;
  return String(code).padStart(digits, "0");
}
