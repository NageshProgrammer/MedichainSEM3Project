const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    match: [/^\S+@\S+\.\S+$/, "Invalid email"]
  },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ["superAdmin", "admin"], default: "superAdmin" }
}, { timestamps: true });

// 🔹 Hash password before saving
adminSchema.pre("save", async function(next){
  if(!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// 🔹 Compare password method
adminSchema.methods.comparePassword = async function(password){
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model("Admin", adminSchema);
