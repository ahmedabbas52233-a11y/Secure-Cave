# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| 2.x     | ✅ Active |
| 1.x     | ❌ End of life |

---

## Reporting a Vulnerability

**Please do not open a public GitHub issue for security vulnerabilities.**

If you discover a security issue in Secure Cave, please report it privately so it can be patched before any public disclosure.

### How to Report

Email: **ahmedabbas52233@gmail.com**

Include in your report:
- A clear description of the vulnerability
- Steps to reproduce it
- The potential impact (data exposure, auth bypass, etc.)
- Any suggested mitigations (optional)

### What to Expect

| Timeline | Action |
|----------|--------|
| **Within 48 hours** | Acknowledgement of your report |
| **Within 7 days** | Severity assessment and triage |
| **Within 30 days** | Patch released (for confirmed vulnerabilities) |
| **After patch release** | Public disclosure coordinated with reporter |

We will credit you in the CHANGELOG and release notes unless you prefer to remain anonymous.

---

## Known Security Design Decisions

### Wrong Master Password Detection

The server never checks the master password. Checking it there would mean the server knows something about the password, which breaks the zero-knowledge design. The check happens in the browser instead (`frontend/src/utils/crypto.js`):

1. After a successful unlock, the browser encrypts a fixed string (`SC_VAULT_VERIFIED_V2`) with the derived AES-GCM key and saves the ciphertext and IV in `localStorage` under `sc_verifier_<email>`.
2. On the next unlock, it derives a key from the password typed and tries to decrypt that value. AES-GCM authenticates what it decrypts, so a wrong key fails, and the lock screen shows a "Wrong password" error instead of opening an empty vault.

The verifier never leaves the browser. Someone who copies it can test password guesses offline, just as they could with any encrypted vault entry, which is why key derivation uses PBKDF2 with 120,000 iterations.

**Limitation:** the verifier is stored per browser. The first unlock on a new browser, or after clearing site data, has nothing to check against, so a wrong password is accepted and saved as the new verifier, and the vault then shows empty entries. Storing the verifier on the server would close this gap without breaking zero knowledge, since it is only ciphertext. Not yet implemented.

### TOTP Secrets Stored Encrypted on Server

TOTP secrets are encrypted the same way as vault passwords (AES-256-GCM with the master key). They are inaccessible to the server.

### JWT Stored in localStorage

JWTs are stored in `localStorage`. This exposes them to XSS attacks. The application uses `helmet` to set a strict Content Security Policy which mitigates most XSS vectors, but this is a known trade-off versus `httpOnly` cookies.

**Mitigation in progress:** Moving to `httpOnly` `SameSite=Strict` cookies in a future release.

### Rate Limiting

Auth endpoints are rate-limited to **20 requests per 15 minutes** per IP. General API endpoints are limited to **100 requests per minute**. These limits are enforced by `express-rate-limit` and can be adjusted in `server.js`.
