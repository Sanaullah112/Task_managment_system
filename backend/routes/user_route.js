import express from "express";
import { register, login, userProfile, updateUserProfile, uploadImage, signout } from "../controllers/user_controller.js";
import { verifyToken } from "../middlewares/user_verify.js";
import upload from "../middlewares/multer.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/user-profile", verifyToken,userProfile);
router.put("/update-profile", verifyToken,updateUserProfile);
router.post("/upload-image", upload.single("image"),uploadImage);
router.post("/sign-out", signout)
 
export default router;
