import { describe, it, expect, vi } from 'vitest';
import { hashPassword, comparePassword, signToken } from '../src/utils/auth.js';
import jwt from 'jsonwebtoken';

describe('Auth Utils', () => {
    it('should hash password correctly', async () => {
        const password = 'password123';
        const hash = await hashPassword(password);
        expect(hash).not.toBe(password);
        expect(hash).toHaveLength(60); // bcrypt hash length
    });

    it('should verify password correctly', async () => {
        const password = 'password123';
        const hash = await hashPassword(password);
        const isValid = await comparePassword(password, hash);
        const isInvalid = await comparePassword('wrongpassword', hash);
        expect(isValid).toBe(true);
        expect(isInvalid).toBe(false);
    });

    it('should sign a JWT token', () => {
        process.env.JWT_SECRET = 'testsecret';
        const id = 'user123';
        const token = signToken(id);
        expect(token).toBeDefined();

        const decoded = jwt.verify(token, 'testsecret');
        expect(decoded.id).toBe(id);
    });
});
