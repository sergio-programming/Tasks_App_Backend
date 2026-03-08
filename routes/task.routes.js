import { Router } from 'express';
import {
    getTasks,
    getTask,
    getTasksByStatus,
    createTask,
    updateTask,
    deleteTask
} from '../controllers/task.controller.js'
import { verifyRole, verifyToken } from '../middlewares/auth.middleware.js';

export const taskRoutes = Router();

taskRoutes.get('/status/:status', verifyToken, verifyRole(['admin', 'user']), getTasksByStatus);
taskRoutes.get('/', verifyToken, verifyRole(['admin', 'user']), getTasks);
taskRoutes.get('/:id', verifyToken, verifyRole(['admin', 'user']), getTask);
taskRoutes.post('/', verifyToken, verifyRole(['admin', 'user']), createTask);
taskRoutes.put('/:id', verifyToken, verifyRole(['admin', 'user']), updateTask);
taskRoutes.delete('/:id', verifyToken, verifyRole(['admin', 'user']), deleteTask);