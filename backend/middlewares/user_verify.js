import jwt from "jsonwebtoken"


export const verifyToken = (req, res, next) => {
  try {
    let token = null;

    // 1. Try cookie token
    if (req.cookies && req.cookies.access_token) {
      token = req.cookies.access_token;
    }

    // 2. Fallback to Bearer token
    if (!token && req.headers.authorization) {
      if (req.headers.authorization.startsWith("Bearer ")) {
        token = req.headers.authorization.split(" ")[1];
      }
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized, token not provided",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded; // userID, userEmail, userName, role
 console.log("User data : ",req.user)
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};



export const adminOnly = (req, res, next) => {
  const token = req.cookies.access_token

  if (!token) {
    return res.status(401).json({success: false, message:"Unauthorized"})
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
    return res.status(401).json({success: false, message:"Unauthorized"})
    }

    req.user = user

    console.log(req.user)

    if (req.user && req.user.role === "admin") {
      next()
    } else {
      return res.status(403).json({success: false, message:"Access Denied, admin only!"})
    }
  })
}
