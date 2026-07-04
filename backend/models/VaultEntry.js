const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  userId:          { type:mongoose.Schema.Types.ObjectId, ref:"User", required:true, index:true },
  site:            { type:String, required:true, trim:true, maxlength:500 },
  username:        { type:String, trim:true, maxlength:500 },
  ciphertext:      { type:String, required:true },
  iv:              { type:String, required:true },
  notesCiphertext: { type:String, default:"" },
  notesIv:         { type:String, default:"" },
  category:        { type:String, enum:["Social","Work","Finance","Other"], default:"Other" },
  createdAt:       { type:Date, default:Date.now },
  updatedAt:       { type:Date, default:Date.now },
});
schema.pre("save", function(next) { this.updatedAt = new Date(); next(); });
module.exports = mongoose.model("VaultEntry", schema);
