import React, { useEffect, useState } from 'react';
import api from '../services/api';
import {
    Users,
    CheckSquare,
    Trash2,
    Shield,
    Search,
    Loader2,
    AlertCircle,
    Clock,
    CheckCircle2
} from 'lucide-react';

interface User {
    id: string;
    email: string;
    role: 'ADMIN' | 'USER';
    createdAt: string;
}

interface Task {
    id: string;
    title: string;
    description: string;
    status: 'PENDING' | 'COMPLETED';
    user: {
        email: string;
    };
    createdAt: string;
}

const AdminOverviewPage: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'users' | 'tasks'>('users');
    const [searchQuery, setSearchQuery] = useState('');
    const [error, setError] = useState<string | null>(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [usersRes, tasksRes] = await Promise.all([
                api.get('/users'),
                api.get('/tasks')
            ]);
            setUsers(usersRes.data.data.users);
            setTasks(tasksRes.data.data.tasks);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to fetch admin data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const deleteUser = async (id: string) => {
        if (!confirm('Are you sure you want to delete this user? This will also delete all their tasks.')) return;
        try {
            await api.delete(`/users/${id}`);
            fetchData();
        } catch (err) {
            console.error('Failed to delete user', err);
        }
    };

    const filteredUsers = users.filter(u => u.email.toLowerCase().includes(searchQuery.toLowerCase()));
    const filteredTasks = tasks.filter(t =>
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.user?.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) {
        return (
            <div className="p-20 flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="text-slate-500 font-medium">Loading administrative overview...</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-in fade-in duration-500">
            <header>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">Admin Control Panel</h1>
                <p className="text-slate-500 text-sm mt-1">Platform-wide management and oversight.</p>
            </header>

            {error && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-red-600 flex items-center gap-3 text-xs font-medium">
                    <AlertCircle className="w-4 h-4" />
                    {error}
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {[
                    { label: 'Total Users', value: users.length, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Global Tasks', value: tasks.length, icon: CheckSquare, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Pending', value: tasks.filter(t => t.status === 'PENDING').length, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'Completed', value: tasks.filter(t => t.status === 'COMPLETED').length, icon: CheckCircle2, color: 'text-blue-600', bg: 'bg-blue-50' },
                ].map((stat, i) => (
                    <div key={i} className="simple-card p-4 md:p-6 flex flex-col items-center text-center gap-2">
                        <div className={`w-8 h-8 md:w-10 md:h-10 ${stat.bg} ${stat.color} rounded-lg flex items-center justify-center mb-1`}>
                            <stat.icon className="w-4 h-4 md:w-5 md:h-5" />
                        </div>
                        <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                        <p className="text-xl md:text-2xl font-bold text-slate-900">{stat.value}</p>
                    </div>
                ))}
            </div>

            <div className="simple-card overflow-hidden">
                {/* Tabs and Search */}
                <div className="p-4 md:p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100">
                        <button
                            onClick={() => { setActiveTab('users'); setSearchQuery(''); }}
                            className={`flex items-center gap-2 px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'users' ? 'bg-white text-primary shadow-sm border border-slate-200' : 'text-slate-400 hover:text-slate-600'
                                }`}
                        >
                            <Users className="w-4 h-4" /> Users
                        </button>
                        <button
                            onClick={() => { setActiveTab('tasks'); setSearchQuery(''); }}
                            className={`flex items-center gap-2 px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'tasks' ? 'bg-white text-primary shadow-sm border border-slate-200' : 'text-slate-400 hover:text-slate-600'
                                }`}
                        >
                            <CheckSquare className="w-4 h-4" /> Tasks
                        </button>
                    </div>

                    <div className="relative w-full md:w-72 group">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                        <input
                            type="text"
                            placeholder={`Search ${activeTab}...`}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="input-field pl-10 h-10 text-xs border-slate-200"
                        />
                    </div>
                </div>

                {/* Content Table */}
                <div className="overflow-x-auto">
                    {activeTab === 'users' ? (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">User</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Role</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Joined Date</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredUsers.map(user => (
                                    <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200 text-[10px] font-bold">
                                                    {user.email[0].toUpperCase()}
                                                </div>
                                                <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">{user.email}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] font-bold uppercase ${user.role === 'ADMIN' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-500'
                                                }`}>
                                                {user.role === 'ADMIN' && <Shield className="w-2.5 h-2.5" />}
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-[11px] text-slate-500 tabular-nums">
                                            {new Date(user.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => deleteUser(user.id)}
                                                disabled={user.role === 'ADMIN'}
                                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Task</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Assigned To</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Status</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Created</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredTasks.map(task => (
                                    <tr key={task.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">{task.title}</p>
                                            <p className="text-[11px] text-slate-400 line-clamp-1">{task.description}</p>
                                        </td>
                                        <td className="px-6 py-4 text-[11px] font-medium text-slate-500">
                                            {task.user?.email || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-1.5">
                                                <div className={`w-1.5 h-1.5 rounded-full ${task.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                                <span className={`text-[10px] font-bold uppercase tracking-wider ${task.status === 'COMPLETED' ? 'text-emerald-600' : 'text-amber-600'}`}>
                                                    {task.status}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-[11px] text-slate-500 tabular-nums">
                                            {new Date(task.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    {((activeTab === 'users' && filteredUsers.length === 0) || (activeTab === 'tasks' && filteredTasks.length === 0)) && (
                        <div className="p-24 text-center flex flex-col items-center justify-center">
                            <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-200 mb-4 border border-slate-100">
                                <Search className="w-5 h-5" />
                            </div>
                            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">No matching results</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminOverviewPage;
