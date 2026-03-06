import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
    CheckCircle2,
    Clock,
    ListTodo,
    Plus,
    ArrowRight,
    Calendar,
    AlertCircle,
    CheckSquare
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface Task {
    id: string;
    title: string;
    description: string;
    status: 'PENDING' | 'COMPLETED';
    createdAt: string;
}

const DashboardPage: React.FC = () => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const response = await api.get('/tasks');
                setTasks(response.data.data.tasks);
            } catch (err: any) {
                setError(err.response?.data?.message || 'Failed to load tasks dashboard');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchTasks();
    }, []);

    const stats = {
        total: tasks.length,
        completed: tasks.filter(t => t.status === 'COMPLETED').length,
        pending: tasks.filter(t => t.status === 'PENDING').length,
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
                    <p className="text-slate-500 text-sm mt-1 flex items-center gap-2">
                        Welcome back, <span className="font-semibold text-slate-700">{user?.email.split('@')[0]}</span>
                    </p>
                </div>
                <Link to="/tasks" className="btn-primary flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Create Task
                </Link>
            </header>

            {error && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-red-600 flex items-center gap-3 text-xs font-medium">
                    <AlertCircle className="w-4 h-4" />
                    {error}
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Total Tasks', value: stats.total, icon: ListTodo, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Completed', value: stats.completed, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                ].map((stat, i) => (
                    <div key={i} className="simple-card p-6 flex items-center justify-between">
                        <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                            <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
                        </div>
                        <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-lg flex items-center justify-center`}>
                            <stat.icon className="w-5 h-5" />
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Tasks */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between px-1">
                        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Recent Activity</h2>
                        <Link to="/tasks" className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
                            Full List <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    <div className="simple-card overflow-hidden">
                        <div className="divide-y divide-slate-100">
                            {tasks.slice(0, 5).map(task => (
                                <div key={task.id} className="p-4 hover:bg-slate-50/50 transition-colors flex items-center justify-between group">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-1.5 h-1.5 rounded-full ${task.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                        <div>
                                            <h3 className="text-sm font-medium text-slate-700 group-hover:text-slate-900 transition-colors">{task.title}</h3>
                                            <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                                                <Calendar className="w-3 h-3" /> {new Date(task.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${task.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                        {task.status}
                                    </span>
                                </div>
                            ))}

                            {tasks.length === 0 && (
                                <div className="p-10 text-center text-slate-400">
                                    <p className="text-xs">No tasks found yet.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Quick Side Card */}
                <div className="space-y-6">
                    <div className="flex items-center px-1">
                        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Overview</h2>
                    </div>
                    <div className="simple-card p-6 bg-slate-900 text-white border-none shadow-indigo-200/50">
                        <h3 className="font-bold text-lg mb-2">Be more productive</h3>
                        <p className="text-slate-400 text-xs leading-relaxed mb-6">
                            You have <span className="text-white font-bold">{stats.pending}</span> tasks waiting for your attention.
                        </p>
                        <Link to="/tasks" className="inline-flex items-center justify-center w-full bg-white text-slate-900 py-2 rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors">
                            Manage Tasks
                        </Link>
                    </div>

                    <div className="simple-card p-5">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                                <CheckSquare className="w-4 h-4" />
                            </div>
                            <h4 className="text-xs font-bold text-slate-800">Productivity Tip</h4>
                        </div>
                        <p className="text-slate-500 text-[11px] leading-relaxed italic">
                            "The best way to get something done is to begin."
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
