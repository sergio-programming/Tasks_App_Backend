import { AppError } from '../helpers/app.error.js';
import { comparePassword } from '../helpers/password.helpers.js';
import { getUserByEmailService } from './user.services.js';
import jwt from 'jsonwebtoken';

export const authenticateUser = async(email, password) => {
    const normalizedEmail = email.trim();
    const normalizedPassword = password.trim();

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        throw new AppError('El email es obligatorio y debe tener un formato válido', 400);
    }

    if (!normalizedPassword || normalizedPassword.length < 6) {
        throw new AppError('La contraseña es obligatoria y debe tener minimo 6 caracteres', 400);
    }

    const user = await getUserByEmailService(email);

    if (!user) {
        throw new AppError('Credenciales inválidas', 403);
    }

    if (!user.isActive) {
        throw new AppError('El usuario se encuentra inactivo', 403);
    }

    const validPassword = await comparePassword(normalizedPassword, user.password);

    if(!validPassword) {
        throw new AppError('Credenciales inválidas', 401);
    }

    return user;
};

export const validateRegisterUserInput = async(fullName, email, password) => {
    const normalizedFullName = fullName.trim();
    const normalizedEmail = email.trim();
    const normalizedPassword = password.trim();

    if (!normalizedFullName || normalizedFullName.length < 3) {
        throw new AppError('El nombre completo es obligatorio y debe tener minimo 3 caracteres', 400);
    }

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        throw new AppError('El email es obligatorio y debe tener un formato válido', 400);
    }

    if (!normalizedPassword || normalizedPassword.length < 6) {
        throw new AppError('La contraseña es obligatoria y debe tener minimo 6 caracteres', 400);
    }

    const user = await getUserByEmailService(normalizedEmail);

    if (user) {
        throw new AppError('Ya existe un usuario con ese email', 409);
    }

    return { fullName, email, password };
};

export const verifyRefreshToken = (token) => {
    try {
        // Verificamos el token usando la clave secreta de refresh
        const REFRESH_SECRET_KEY = process.env.JWT_REFRESH_SECRET_KEY;
        const decoded = jwt.verify(token, REFRESH_SECRET_KEY);
        return decoded;
    } catch (error) {
        throw new AppError('Refresh token inválido o expirado', 403);
    }
};