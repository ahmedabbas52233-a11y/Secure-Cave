require("dotenv").config();
const express     = require("express");
const mongoose    = require("mongoose");
const cors        = require("cors");
const helmet      = require("helmet");
const morgan      = require("morgan");
const rateLimit   = require("express-rate-limit");

const authRoutes  = require("./routes/auth");
const vaultRoutes = require("./routes/vault");
const totpRoutes  = require("./routes/totp");

const app  = express();
const PROD = process.env.NODE_ENV === "production";

// Collapse double-slashes from VITE_API_URL trailing-slash mistakes
app.use((req, _res, next) => { req.url = req.url.replace(/\/{2,}/g, "/"); next(); });

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  methods: ["GET","POST","PUT","DELETE"],
  allowedHeaders: ["Content-Type","Authorization"],
}));
// FIX: 10kb → 100kb (encrypted notes + ciphertext can exceed old limit)
app.use(express.json({ limit: "100kb" }));
// FIX: morgan only in dev — don't log request details in production
if (!PROD) app.use(morgan("dev"));

const authLimiter = rateLimit({ windowMs: 15*60_000, max: 20, message: { error: "Too many auth attempts." } });
const apiLimiter  = rateLimit({ windowMs:    60_000, max: 100, message: { error: "Rate limit exceeded."   } });
app.use("/api/auth", authLimiter);
app.use("/api",      apiLimiter);

app.use("/api/auth",  authRoutes);
app.use("/api/vault", vaultRoutes);
app.use("/api/totp",  totpRoutes);

app.get("/api/health", (_req, res) => res.json({ status:"alive", cave:"secure" }));

app.use((req, res) => {
  if (!PROD) console.warn(`404: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ error:"Route not found", method:req.method, path:req.originalUrl,
    hint:"Check VITE_API_URL in frontend/.env — no trailing slash." });
});

app.use((err, _req, res, _next) => {
  if (!PROD) console.error("Server error:", err);
  res.status(err.status || 500).json({ error: PROD ? "Internal server error" : err.message });
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(
      `🔥 Secure Cave :${PORT} [${PROD?"production":"development"}]`
    ));
  })
  .catch(err => { console.error("❌ MongoDB:", err.message); process.exit(1); });
