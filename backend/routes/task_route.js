import express from "express";
import { adminOnly, verifyToken } from "../middlewares/user_verify.js";
import { createTask, deleteTasks, getAllTasks, getDashboardData, getTaskById, getTasks, updateTaskChecklist, updateTasks, updateTaskStatus, userDashboardData } from "../controllers/task_controller.js";

const router = express.Router();

router.post('/create', verifyToken, adminOnly, createTask);
router.get('/', verifyToken, getTasks);
router.get('/all', verifyToken, getAllTasks);
router.get('/dashboard-data', verifyToken, adminOnly, getDashboardData);
router.get('/user-dashboard-data', verifyToken, userDashboardData);
router.get('/:id', verifyToken, getTaskById);
router.put('/:id', verifyToken, updateTasks);
router.delete('/:id', verifyToken, adminOnly, deleteTasks);
router.put('/:id/status', verifyToken, updateTaskStatus);
router.put('/:id/todo', verifyToken, updateTaskChecklist);


export default router;