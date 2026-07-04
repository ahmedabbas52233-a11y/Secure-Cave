const express   = require("express");
const jwt       = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const User      = require("../models/User");
const VaultEntry= require("../models/VaultEntry");
const TOTPEntry = require("../models/TOTPEntry");
const auth      = require("../middleware/auth");

const router   = express.Router();
const signToken = id => jwt.sign({ userId:id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN||"7d" });
const pwRule    = () => body("password").isLength({min:8}).withMessage("Password must be at least 8 characters");

// Register
router.post("/register",
  [body("email").isEmail().normalizeEmail(), pwRule()],
  async (req, res) => {
    const errs = validationResult(req);
    if (!errs.isEmpty()) return res.status(400).json({ errors: errs.array() });
    try {
      const { email, password } = req.body;
      if (await User.findOne({ email })) return res.status(409).json({ error:"Email already registered" });
      const user = new User({ email, passwordHash: password });
      await user.save();
      res.status(201).json({ token: signToken(user._id), user });
    } catch { res.status(500).json({ error:"Registration failed" }); }
  }
);

// Login
router.post("/login",
  [body("email").isEmail().normalizeEmail(), pwRule()],
  async (req, res) => {
    const errs = validationResult(req);
    if (!errs.isEmpty()) return res.status(400).json({ errors: errs.array() });
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });
      if (!user || !(await user.comparePassword(password)))
        return res.status(401).json({ error:"Invalid credentials" });
      res.json({ token: signToken(user._id), user });
    } catch { res.status(500).json({ error:"Login failed" }); }
  }
);

// Me
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error:"User not found" });
    res.json({ user });
  } catch { res.status(500).json({ error:"Failed to fetch user" }); }
});

// Change password (auth half — client re-encrypts vault separately)
router.put("/password", auth,
  [body("currentPassword").notEmpty(), body("newPassword").isLength({min:8}).withMessage("New password must be at least 8 characters")],
  async (req, res) => {
    const errs = validationResult(req);
    if (!errs.isEmpty()) return res.status(400).json({ errors: errs.array() });
    try {
      const user = await User.findById(req.userId);
      if (!user || !(await user.comparePassword(req.body.currentPassword)))
        return res.status(401).json({ error:"Current password is incorrect" });
      user.passwordHash = req.body.newPassword;
      await user.save();
      res.json({ message:"Password updated" });
    } catch { res.status(500).json({ error:"Failed to update password" }); }
  }
);

// Delete account — GDPR right to erasure
router.delete("/account", auth,
  [body("password").notEmpty()],
  async (req, res) => {
    const errs = validationResult(req);
    if (!errs.isEmpty()) return res.status(400).json({ errors: errs.array() });
    try {
      const user = await User.findById(req.userId);
      if (!user || !(await user.comparePassword(req.body.password)))
        return res.status(401).json({ error:"Incorrect password — deletion cancelled" });
      await Promise.all([
        VaultEntry.deleteMany({ userId: req.userId }),
        TOTPEntry.deleteMany({ userId: req.userId }),
        User.findByIdAndDelete(req.userId),
      ]);
      res.json({ message:"Account and all data permanently deleted" });
    } catch { res.status(500).json({ error:"Failed to delete account" }); }
  }
);

module.exports = router;
