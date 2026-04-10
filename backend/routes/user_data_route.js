import express from "express";
import {verifyToken,adminOnly} from "../middlewares/user_verify.js"
import { getUser, getUserById } from "../controllers/user-data-controller.js";

const router = express.Router();

// User managment route
router.get('/get-users',verifyToken, adminOnly, getUser )
router.get('/:id',verifyToken, getUserById )

export default router;  