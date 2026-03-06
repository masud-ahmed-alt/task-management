import prisma from '../utils/prisma.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { z } from 'zod';

const taskSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    status: z.enum(['PENDING', 'COMPLETED']).optional(),
});

export const getTasks = async (req, res, next) => {
    try {
        let tasks;
        if (req.user.role === 'ADMIN') {
            tasks = await prisma.task.findMany({
                include: { user: { select: { email: true } } },
            });
        } else {
            tasks = await prisma.task.findMany({
                where: { userId: req.user.id },
            });
        }

        res.status(200).json({
            status: 'success',
            results: tasks.length,
            data: { tasks },
        });
    } catch (error) {
        next(error);
    }
};

export const createTask = async (req, res, next) => {
    try {
        const validatedData = taskSchema.parse(req.body);

        const task = await prisma.task.create({
            data: {
                ...validatedData,
                userId: req.user.id,
            },
        });

        res.status(201).json({
            status: 'success',
            data: { task },
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return next(new AppError(error.errors[0].message, 400));
        }
        next(error);
    }
};

export const updateTask = async (req, res, next) => {
    try {
        const { id } = req.params;
        const validatedData = taskSchema.partial().parse(req.body);

        const task = await prisma.task.findUnique({
            where: { id },
        });

        if (!task) {
            return next(new AppError('No task found with that ID', 404));
        }

        // Check if user is owner or admin
        if (task.userId !== req.user.id && req.user.role !== 'ADMIN') {
            return next(new AppError('You do not have permission to update this task', 403));
        }

        const updatedTask = await prisma.task.update({
            where: { id },
            data: validatedData,
        });

        res.status(200).json({
            status: 'success',
            data: { task: updatedTask },
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return next(new AppError(error.errors[0].message, 400));
        }
        next(error);
    }
};

export const deleteTask = async (req, res, next) => {
    try {
        const { id } = req.params;

        const task = await prisma.task.findUnique({
            where: { id },
        });

        if (!task) {
            return next(new AppError('No task found with that ID', 404));
        }

        // Check if user is owner or admin
        if (task.userId !== req.user.id && req.user.role !== 'ADMIN') {
            return next(new AppError('You do not have permission to delete this task', 403));
        }

        await prisma.task.delete({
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
