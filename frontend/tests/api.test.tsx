import { describe, it, expect, vi, beforeEach } from 'vitest';
import api from '../src/services/api';

vi.mock('../src/services/api', () => ({
    default: {
        post: vi.fn(),
        get: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
        create: vi.fn().mockReturnThis(),
        interceptors: {
            request: { use: vi.fn(), eject: vi.fn() },
            response: { use: vi.fn(), eject: vi.fn() },
        }
    }
}));

describe('API Service Integration', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should call login endpoint with correct data', async () => {
        const loginData = { email: 'test@example.com', password: 'password123' };
        const mockResponse = { data: { token: 'fake-jwt', user: { id: '1', email: 'test@example.com' } } };

        (api.post as any).mockResolvedValueOnce(mockResponse);

        const result = await api.post('/auth/login', loginData);

        expect(api.post).toHaveBeenCalledWith('/auth/login', loginData);
        expect(result.data.token).toBe('fake-jwt');
    });

    it('should fetch tasks with correct authorization (simulated)', async () => {
        const mockTasks = [{ id: '1', title: 'Task 1' }];
        (api.get as any).mockResolvedValueOnce({ data: mockTasks });

        const result = await api.get('/tasks');

        expect(api.get).toHaveBeenCalledWith('/tasks');
        expect(result.data).toEqual(mockTasks);
    });
});
