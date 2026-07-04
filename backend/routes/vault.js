const express    = require("express");
const { body, validationResult } = require("express-validator");
const auth       = require("../middleware/auth");
const VaultEntry = require("../models/VaultEntry");

const router = express.Router();
router.use(auth);

const validators = [
  body("site").trim().notEmpty().isLength({max:500}),
  body("ciphertext").notEmpty(),
  body("iv").notEmpty(),
  body("category").optional().isIn(["Social","Work","Finance","Other"]),
  body("notesCiphertext").optional().isString(),
  body("notesIv").optional().isString(),
];

router.get("/", async (req, res) => {
  try {
    const entries = await VaultEntry.find({ userId:req.userId }).sort({ createdAt:-1 }).limit(1000);
    res.json({ entries });
  } catch { res.status(500).json({ error:"Failed to fetch vault" }); }
});

router.post("/", validators, async (req, res) => {
  const errs = validationResult(req); if (!errs.isEmpty()) return res.status(400).json({ errors:errs.array() });
  try {
    const { site,username,ciphertext,iv,category,notesCiphertext="",notesIv="" } = req.body;
    const entry = new VaultEntry({ userId:req.userId,site,username,ciphertext,iv,category,notesCiphertext,notesIv });
    await entry.save(); res.status(201).json({ entry });
  } catch { res.status(500).json({ error:"Failed to create entry" }); }
});

router.put("/:id", validators, async (req, res) => {
  const errs = validationResult(req); if (!errs.isEmpty()) return res.status(400).json({ errors:errs.array() });
  try {
    const entry = await VaultEntry.findOne({ _id:req.params.id,userId:req.userId });
    if (!entry) return res.status(404).json({ error:"Entry not found" });
    const { site,username,ciphertext,iv,category,notesCiphertext="",notesIv="" } = req.body;
    Object.assign(entry, { site,username,ciphertext,iv,category,notesCiphertext,notesIv });
    await entry.save(); res.json({ entry });
  } catch { res.status(500).json({ error:"Failed to update entry" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    const entry = await VaultEntry.findOneAndDelete({ _id:req.params.id,userId:req.userId });
    if (!entry) return res.status(404).json({ error:"Entry not found" });
    res.json({ message:"Entry deleted" });
  } catch { res.status(500).json({ error:"Failed to delete entry" }); }
});

module.exports = router;
