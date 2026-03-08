import { Router } from "express";
import { login, logout, singup, refresh } from "../controllers/auth.controller.js";

export const authRoutes = Router();

authRoutes.post('/login', login);
authRoutes.post('/logout', logout);
authRoutes.post('/signup', singup);
authRoutes.post('/refresh', refresh);