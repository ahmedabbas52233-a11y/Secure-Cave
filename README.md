# Secure Cave

A self-hosted, zero-knowledge password manager. Passwords and 2FA secrets are encrypted in the browser before they are sent anywhere, so the server only ever stores ciphertext.

> **Learning project.** Secure Cave was built to learn applied cryptography and secure full-stack design. It has not been independently audited, so please don't use it for real passwords. Known trade-offs are listed in [SECURITY.md](SECURITY.md).

## How the encryption works

1. When you unlock the vault, your master password and email are turned into a 256-bit AES-GCM key in the browser with PBKDF2-SHA-256 (120,000 iterations, per-user salt), using the Web Crypto API. The key is never sent to the server.
2. Every vault entry and TOTP secret is encrypted with that key and a fresh random 12-byte IV. The server stores only the ciphertext and IV.
3. Signing in to the account (bcrypt-hashed password, JWT) only identifies you to the API. It cannot decrypt anything.
4. A small encrypted verifier kept in the browser detects a wrong master password instead of silently showing empty entries.
5. The breach check uses the Have I Been Pwned range API with k-anonymity: only the first 5 characters of the password's SHA-1 hash leave the browser.

## Features

- Encrypted vault with categories, search, and password reveal and copy
- Password and passphrase generators
- Health view that flags weak, reused and old passwords, plus a breach check against Have I Been Pwned
- TOTP 2FA codes with countdown
- Auto-lock settings, and light and dark themes
- Responsive layout with a mobile sidebar

## Tech stack

| Layer | Tools |
| --- | --- |
| Front end | React 18, Vite, Web Crypto API |
| Back end | Node.js, Express, MongoDB (Mongoose), bcryptjs, JSON Web Tokens |
| Security middleware | helmet, express-rate-limit, express-validator |
| Testing and CI | Playwright end-to-end tests, GitHub Actions |

## Running it locally

You need Node.js 20.19 or later and a MongoDB instance (local or Atlas).

```bash
# Back end, on port 5000
cd backend
cp .env.example .env   # set MONGODB_URI and a long random JWT_SECRET
npm install
npm run dev

# Front end, on port 5173, in a second terminal
cd frontend
cp .env.example .env
npm install
npm run dev
```

End-to-end tests:

```bash
cd frontend
npx playwright install
npm run test:e2e
```

## Security

Auth endpoints are rate-limited, helmet sets a strict Content Security Policy, and CI checks for hard-coded secrets and for logging of auth headers. Design decisions and known limitations, such as the JWT currently living in `localStorage`, are documented in [SECURITY.md](SECURITY.md). See [CHANGELOG.md](CHANGELOG.md) for fixes made so far.

Screenshot guidelines for contributors are in [docs/screenshots](docs/screenshots/README.md).

## Contributing

Issues and pull requests are welcome. To get started:

1. Fork the repo and create a branch from `main`.
2. Follow the setup steps above and make sure the tests pass.
3. Open a pull request that explains what you changed and why.

Not sure where to start? Open an issue describing what you would like to work on and I will help you scope it.

## License

[MIT](LICENSE)
