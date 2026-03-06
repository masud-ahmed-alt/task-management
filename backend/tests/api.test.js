import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import prisma from '../src/utils/prisma.js';

// Mock prisma
vi.mock('../src/utils/prisma.js', () => ({
    default: {
        user: {
            findUnique: vi.fn(),
            create: vi.fn(),
        },
        task: {
            findMany: vi.fn(),
            create: vi.fn(),
        },
    },
}));

describe('Auth API', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('POST /auth/register - should create a new user', async () => {
        prisma.user.findUnique.mockResolvedValue(null);
        prisma.user.create.mockResolvedValue({
            id: '1',
            email: 'test@example.com',
            role: 'USER',
        });

        const res = await request(app)
            .post('/auth/register')
            .send({
                email: 'test@example.com',
                password: 'password123',
            });

        expect(res.statusCode).toBe(201);
        expect(res.body.status).toBe('success');
        expect(res.body.token).toBeDefined();
    });

    it('POST /auth/login - should return token for valid credentials', async () => {
        const hashedPassword = await import('../src/utils/auth.js').then(m => m.hashPassword('password123'));

        prisma.user.findUnique.mockResolvedValue({
            id: '1',
            email: 'test@example.com',
            password: hashedPassword,
            role: 'USER',
        });

        const res = await request(app)
            .post('/auth/login')
            .send({
                email: 'test@example.com',
                password: 'password123',
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.status).toBe('success');
        expect(res.body.token).toBeDefined();
    });
});
