import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { CheckSquare, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';

const registerSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
    role: z.enum(['USER', 'ADMIN']),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

type RegisterForm = z.infer<typeof registerSchema>;

const RegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterForm>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            role: 'USER',
        },
    });

    const onSubmit = async (data: RegisterForm) => {
        setIsLoading(true);
        setError(null);
        try {
            await api.post('/auth/register', {
                email: data.email,
                password: data.password,
                role: data.role,
            });
            setSuccess(true);
            setTimeout(() => navigate('/login'), 2000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background p-6">
                <div className="max-w-[400px] w-full simple-card p-12 text-center">
                    <div className="flex justify-center mb-6">
                        <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-green-600">
                            <ShieldCheck className="w-10 h-10" />
                        </div>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">Account Ready</h1>
                    <p className="text-slate-500 text-sm mt-3 leading-relaxed">
                        Your account has been created successfully. Redirecting you to sign in...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-6">
            <div className="max-w-[440px] w-full simple-card p-8">
                <div className="mb-8">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-2 bg-primary/10 rounded-lg text-primary">
                            <CheckSquare className="w-6 h-6" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-slate-900">TaskFlow</span>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">Create account</h1>
                    <p className="text-slate-500 text-sm mt-1">Start managing your tasks more effectively today</p>
                </div>

                {error && (
                    <div className="mb-6 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-3 text-red-600 animate-in fade-in duration-300">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <p className="text-xs font-medium">{error}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 ml-1">Email Address</label>
                        <input
                            {...register('email')}
                            type="email"
                            placeholder="name@example.com"
                            className={`input-field ${errors.email ? 'border-red-300 focus:ring-red-100' : ''}`}
                        />
                        {errors.email && (
                            <p className="mt-1 text-[11px] text-red-500 font-medium">{errors.email.message}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 ml-1">Password</label>
                            <input
                                {...register('password')}
                                type="password"
                                placeholder="••••••••"
                                className={`input-field ${errors.password ? 'border-red-300 focus:ring-red-100' : ''}`}
                            />
                            {errors.password && (
                                <p className="mt-1 text-[11px] text-red-500 font-medium">{errors.password.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 ml-1">Confirm</label>
                            <input
                                {...register('confirmPassword')}
                                type="password"
                                placeholder="••••••••"
                                className={`input-field ${errors.confirmPassword ? 'border-red-300 focus:ring-red-100' : ''}`}
                            />
                            {errors.confirmPassword && (
                                <p className="mt-1 text-[11px] text-red-500 font-medium">{errors.confirmPassword.message}</p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 ml-1">Role</label>
                        <select
                            {...register('role')}
                            className="input-field"
                        >
                            <option value="USER">Standard User</option>
                            <option value="ADMIN">Administrator</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="btn-primary w-full py-2.5 mt-2"
                    >
                        {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                        ) : (
                            'Create Account'
                        )}
                    </button>
                </form>

                <div className="mt-6 pt-6 border-t border-slate-100 text-center">
                    <p className="text-sm text-slate-500">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary font-semibold hover:underline">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
