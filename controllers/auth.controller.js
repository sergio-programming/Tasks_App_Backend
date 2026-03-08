import { authenticateUser, validateRegisterUserInput, verifyRefreshToken } from "../services/auth.services.js";
import { generateTokens } from "../helpers/token.helpers.js";
import { createUserService, getUserByIdService } from "../services/user.services.js";
import { hashPassword } from "../helpers/password.helpers.js";

export const login = async(req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await authenticateUser(email, password);

        const { accessToken, refreshToken } = generateTokens(user);

        // Manda el refreshToken por Cookie HTTP-Only
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            message: 'Inicio de sesión exitoso',
            accessToken,
            user: {
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        next(error);
    } 
};

export const logout = async(req, res, next) => {
    try {
        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        });

        return res.status(200).json({ message: 'Sesión cerrada correctamente' });
    } catch (error) {
        next(error);
    }
};

export const singup = async(req, res, next) => {
    try {
        const { fullName, email, password } = req.body;

        const validatedData = await validateRegisterUserInput(fullName, email, password);

        const hashedPassword = await hashPassword(validatedData.password);

        const newUser = await createUserService({
            ...validatedData,
            password: hashedPassword,
            role: 'user'
        });

        const { password:_, ...userResponse } = newUser;

        return res.status(201).json({
            message: 'Registro exitoso de usuario',
            user: userResponse
        })

    } catch (error) {
        next(error);
    }
};

export const refresh = async (req, res, next) => {
    try {
        // 1. Obtener el token de las cookies
        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return next(new AppError('No hay refresh token', 401));
        }

        // 2. Verificar el token
        const decoded = verifyRefreshToken(refreshToken);
        
        // 3. Buscar al usuario para asegurarse de que sigue activo/existe
        const user = await getUserByIdService(decoded.id);
        if (!user || !user.isActive) {
            return next(new AppError('Usuario no encontrado o inactivo', 403));
        }

        // 4. Generar NUEVO accessToken (el refreshToken se mantiene igual o podrías rotarlo)
        const { accessToken } = generateTokens(user);

        return res.status(200).json({
            accessToken
        });

    } catch (error) {
        next(error);
    }
};