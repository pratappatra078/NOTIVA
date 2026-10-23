const mongoose = require("mongoose"); 
const bcrypt = require("bcryptjs"); 

const userSchema = new mongoose.Schema( 
  { 
    name: { 
      type: String, 
      required: true, 
      trim: true, 
    }, 
    email: { 
      type: String, 
      required: true, 
      unique: true, 
      lowercase: true, 
      trim: true, 
    }, 
    password: { 
      type: String, 
      required: false, 
    }, 
    googleId: { 
      type: String, 
      default: null, 
    }, 
    isVerified: { 
      type: Boolean, 
      default: false, 
    }, 
    verifyCode: { 
      type: String, 
      default: null, 
    }, 
    verifyCodeExpires: { 
      type: Date, 
      default: null, 
    }, 
  }, 
  { 
    timestamps: true, 
  } 
); 

// This middleware automatically hashes the user's password using bcrypt before saving it to MongoDB, but only when the password has been modified.
userSchema.pre("save", async function () { 
  if (!this.isModified("password")) { 
    return; 
  } 
  this.password = await bcrypt.hash(this.password, 10); 
}); 

// This method checks whether the password entered during login is correct without storing or decrypting the original password.
userSchema.methods.comparePassword = async function (candidatePassword) { 
  if (!this.password) { 
    return false; 
  } 
  return bcrypt.compare(candidatePassword, this.password); 
}; 

module.exports = mongoose.models.User || mongoose.model("User", userSchema); 