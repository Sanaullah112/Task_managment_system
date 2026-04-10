import User from "../models/user_model.js";
import bcryptjs from "bcryptjs";

export const register = async (req, res, next) => {
  try {
   const { name, email, password, profileImageUrl, adminJoinCode } = req.body;

  // check if user already exists
    const userExist = await User.findOne({ email });
    if (userExist) {
      return res.status(400).json({ message: "User already exists" });
    }
  // check user role
  let role = "user"
if (adminJoinCode && adminJoinCode === process.env.ADMIN_JOIN_CODE) {
  role = "admin";
}

  /// created new user
    const user = await User.create({
      name,
      email,
      password,
      profileImageUrl,
      role
    });
  // created successfully
    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      },
      // generated token
      // token : await user.generatedToken()
    });
  } catch (error) {
    next(error);
  }
};

// Login setup
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // email check
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
  
    // npassword matching
    const isMatch = await user.ComparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
   const { password: pass, ...rest } = user._doc
   
  const token = await user.generatedToken();

res.status(200).cookie("access_token", token, { httpOnly: true }).json(rest)
  

  } catch (error) {
    next(error);
  }
};

// User profile setup
export const userProfile = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user
    });
  } catch (error) {
    next(error);
  }
};

// Update user profile setup
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
    if(!user){
      res.status(404).json({seccess:false, message: "User Not Found!"})
    }
    user.name = req.body.name || user.name
    user.email = req.body.email || user.email

    if (req.body.password){
      user.password = bcryptjs.hashSync(req.body.password, 10)
    }
    const updateUser = await user.save()
    
  const token = await user.generatedToken();

    const { password: pass, ...rest} = user._doc
    res.status(200).cookie("access_token", token, { httpOnly: true }).json(rest)
  } catch (error) {
    next(error);
  }
}

// upload image 
export const uploadImage = async(req, res, next) => {
  try {
    if(!req.file){
      res.status(400).json({success: false, message: "No file uploads!"})
    }
    const imageUrl = `${req.protocol}://${req.get("host")}/uploads${req.file.filename}`
    res.status(200).json({ imageUrl })
  } catch (error) {
    next(error)
  }
}

export const signout = async (req, res, next) => {
  try {
    res
      .clearCookie("access_token")
      .status(200)
      .json("User has been loggedout successfully!")
  } catch (error) {
    next(error)
  }
}
