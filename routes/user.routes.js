import { Router } from 'express';
import { 
    getUsers,
    getUser,
    getUsersByRole,
    createUser,
    updateUser,
    deleteUser,
    cancelledUser,
    activateUser
 } from '../controllers/user.controller.js';
 import { verifyToken, isAdmin } from '../middlewares/auth.middleware.js';

export const userRoutes = Router();

userRoutes.get('/', verifyToken, isAdmin, getUsers);
userRoutes.get('/:id', verifyToken, isAdmin, getUser);
userRoutes.get('/role/:role', verifyToken, isAdmin, getUsersByRole);
userRoutes.post('/', verifyToken, isAdmin, createUser);
userRoutes.put('/:id', verifyToken, isAdmin, updateUser);
userRoutes.patch('/:id/cancel', verifyToken, isAdmin, cancelledUser);
userRoutes.patch('/:id/active', verifyToken, isAdmin, activateUser);
userRoutes.delete('/:id', verifyToken, isAdmin, deleteUser);