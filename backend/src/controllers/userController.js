import prisma from '../utils/prisma.js';
import { AppError } from '../middleware/errorMiddleware.js';

export const getAllUsers = async (req, res, next) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                email: true,
                role: true,
                createdAt: true,
            },
        });

        res.status(200).json({
            status: 'success',
            results: users.length,
            data: { users },
        });
    } catch (error) {
        next(error);
    }
};

export const deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;

        const user = await prisma.user.findUnique({
            where: { id },
        });

        if (!user) {
            return next(new AppError('No user found with that ID', 404));
        }

        await prisma.user.delete({
            where: { id },
        });

        res.status(204).json({
            status: 'success',
            data: null,
        });
    } catch (error) {
        next(error);
    }
};

export const getMe = async (req, res, next) => {
    res.status(200).json({
        status: 'success',
        data: {
            user: {
                id: req.user.id,
                email: req.user.email,
                role: req.user.role,
                createdAt: req.user.createdAt,
            },
        },
    });
};
