import express from 'express';
import { adminOnly, verifyToken } from '../middlewares/user_verify.js';
import { exportTaskReport, exportUsersReport } from '../controllers/report_controller.js';


const router = express.Router() 

router.get('/export/tasks', verifyToken, adminOnly, exportTaskReport)
router.get('/export/user', verifyToken, adminOnly, exportUsersReport)

export default router