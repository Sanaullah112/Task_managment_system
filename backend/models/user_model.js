import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// user schema
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true
    },
    password: {
      type: String,
      required: true
    },
    profileImageUrl: {
      type: String,
      
    },
    role: {
      type: String,
      enum: ["admin","user"],
      default: "user",
    }
  },
  { timestamps: true }
);

// password hashing setup
userSchema.pre("save",async function (next) {
  try {
    if(!this.isModified('password')){
      next();
    }
   const salt = await bcrypt.genSalt(10);
   this.password = await bcrypt.hash(this.password, salt);

  } catch (error) {
    console.log(error)
  }
})

// copmare password setup
userSchema.methods.ComparePassword = async function (password) {
  try {
    return bcrypt.compare(password, this.password);
  } catch (error) {
    console.log(error)
  }
}

userSchema.methods.generatedToken = async function () {
  try {
    return jwt.sign({
      userID : this._id.toString(),
      userEmail : this.email,
      userName : this.name, 
      role : this.role,
    },process.env.JWT_SECRET,{ expiresIn : '7d' })
  } catch (error) {
    console.log(error)
  }
}

// user model
const User = mongoose.model("User", userSchema);
export default User;
