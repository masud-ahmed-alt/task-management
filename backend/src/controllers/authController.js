import prisma from '../utils/prisma.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { z } from 'zod';
import { hashPassword, comparePassword, signToken } from '../utils/auth.js';

const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(['USER', 'ADMIN']).optional(),
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});


export const register = async (req, res, next) => {
    try {
        const validatedData = registerSchema.parse(req.body);

        const userExists = await prisma.user.findUnique({
            where: { email: validatedData.email },
        });

        if (userExists) {
            return next(new AppError('User already exists', 400));
        }

        const hashedPassword = await hashPassword(validatedData.password);

        const user = await prisma.user.create({
            data: {
                email: validatedData.email,
                password: hashedPassword,
                role: validatedData.role || 'USER',
            },
        });

        const token = signToken(user.id);

        res.status(201).json({
            status: 'success',
            token,
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                },
            },
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return next(new AppError(error.errors[0].message, 400));
        }
        next(error);
    }
};

export const login = async (req, res, next) => {
    try {
        const validatedData = loginSchema.parse(req.body);

        const user = await prisma.user.findUnique({
            where: { email: validatedData.email },
        });

        if (!user || !(await comparePassword(validatedData.password, user.password))) {
            return next(new AppError('Incorrect email or password', 401));
        }

        const token = signToken(user.id);

        res.status(200).json({
            status: 'success',
            token,
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                },
            },
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return next(new AppError(error.errors[0].message, 400));
        }
        next(error);
    }
};
