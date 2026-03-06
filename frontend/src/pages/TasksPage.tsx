import React, { useEffect, useState } from 'react';
import api from '../services/api';
import {
    PlusCircle,
    Search,
    X,
    Loader2,
    AlertCircle
} from 'lucide-react';
import TaskCard from '../components/TaskCard';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

interface Task {
    id: string;
    title: string;
    description: string;
    status: 'PENDING' | 'COMPLETED';
    createdAt: string;
}

const taskSchema = z.object({
    title: z.string().min(3, 'Title is too short'),
    description: z.string().min(10, 'Description is too short'),
    status: z.enum(['PENDING', 'COMPLETED']),
});

type TaskForm = z.infer<typeof taskSchema>;

const TasksPage: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('ALL');
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<TaskForm>({
        resolver: zodResolver(taskSchema),
    });

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const response = await api.get('/tasks');
            setTasks(response.data.data.tasks);
        } catch (err: any) {
            console.error('Failed to fetch tasks', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const onSubmit = async (data: TaskForm) => {
        try {
            if (editingTask) {
                await api.put(`/tasks/${editingTask.id}`, data);
            } else {
                await api.post('/tasks', data);
            }
            setIsModalOpen(false);
            setEditingTask(null);
            reset();
            fetchTasks();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to save task');
        }
    };

    const toggleStatus = async (task: Task) => {
        try {
            await api.put(`/tasks/${task.id}`, {
                ...task,
                status: task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED',
            });
            fetchTasks();
        } catch (err) {
            console.error('Failed to toggle status', err);
        }
    };

    const deleteTask = async (id: string) => {
        if (!confirm('Are you sure you want to delete this task?')) return;
        try {
            await api.delete(`/tasks/${id}`);
            fetchTasks();
        } catch (err) {
            console.error('Failed to delete task', err);
        }
    };

    const handleEdit = (task: Task) => {
        setEditingTask(task);
        reset({
            title: task.title,
            description: task.description,
            status: task.status,
        });
        setIsModalOpen(true);
    };

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            task.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filter === 'ALL' || task.status === filter;
        return matchesSearch && matchesFilter;
    });

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Task Management</h1>
                    <p className="text-slate-500 text-sm mt-1">Create, organize and track your daily workflows</p>
                </div>

                <div className="flex items-center gap-3">
                    {error && (
                        <div className="hidden lg:flex items-center gap-2 p-2 px-3 bg-red-50 border border-red-100 rounded-lg text-red-600 text-[11px] font-bold animate-in slide-in-from-right-4 duration-300">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>{error}</span>
                            <button onClick={() => setError(null)} className="ml-2 hover:text-red-800"><X className="w-3 h-3" /></button>
                        </div>
                    )}
                    <button
                        onClick={() => {
                            setEditingTask(null);
                            reset({ title: '', description: '', status: 'PENDING' });
                            setIsModalOpen(true);
                        }}
                        className="btn-primary flex items-center gap-2 px-6"
                    >
                        <PlusCircle className="w-4 h-4" />
                        New Task
                    </button>
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1 group">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                    <input
                        type="text"
                        placeholder="Search tasks..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="input-field pl-10 h-10 border-slate-200 hover:border-slate-300 focus:shadow-sm"
                    />
                </div>
                <div className="flex items-center gap-1 p-1 bg-slate-100/50 border border-slate-200 rounded-xl">
                    {(['ALL', 'PENDING', 'COMPLETED'] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all ${filter === f
                                ? 'bg-white text-primary shadow-sm border border-slate-200'
                                : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="p-32 flex flex-col items-center justify-center gap-4">
                    <Loader2 className="w-8 h-8 text-primary/40 animate-spin" />
                    <p className="text-slate-400 text-xs font-medium uppercase tracking-widest">Loading tasks...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredTasks.map((task) => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            onToggle={toggleStatus}
                            onEdit={handleEdit}
                            onDelete={deleteTask}
                        />
                    ))}

                    {filteredTasks.length === 0 && (
                        <div className="col-span-full py-24 simple-card flex flex-col items-center justify-center text-center p-8 border-dashed bg-slate-50/30">
                            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-slate-300 mb-4 border border-slate-100 shadow-sm">
                                <Search className="w-5 h-5" />
                            </div>
                            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-tight">No tasks found</h3>
                            <p className="text-slate-400 text-xs mt-1 max-w-[200px] leading-relaxed">
                                Try adjusting your search or filters to find what you're looking for.
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* Task Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={() => setIsModalOpen(false)} />
                    <div className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-border max-h-[90vh] flex flex-col">
                        <div className="p-6 pb-2 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-900">
                                {editingTask ? 'Edit Task' : 'New Task'}
                            </h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-1.5 text-slate-400 hover:bg-slate-50 rounded-lg transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5 overflow-y-auto">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Title</label>
                                <input
                                    {...register('title')}
                                    placeholder="Task summary"
                                    className={`input-field ${errors.title ? 'border-red-300' : ''}`}
                                />
                                {errors.title && <p className="text-[10px] text-red-500 font-medium ml-1">{errors.title.message}</p>}
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Description</label>
                                <textarea
                                    {...register('description')}
                                    rows={3}
                                    placeholder="Detailed notes"
                                    className={`input-field resize-none ${errors.description ? 'border-red-300' : ''}`}
                                />
                                {errors.description && <p className="text-[10px] text-red-500 font-medium ml-1">{errors.description.message}</p>}
                            </div>

                            {editingTask && (
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Status</label>
                                    <div className="flex gap-2 p-1 bg-slate-50 rounded-xl border border-slate-100">
                                        {['PENDING', 'COMPLETED'].map((s) => (
                                            <label key={s} className="flex-1 relative cursor-pointer group">
                                                <input
                                                    type="radio"
                                                    value={s}
                                                    {...register('status')}
                                                    className="peer absolute inset-0 opacity-0 cursor-pointer"
                                                />
                                                <div className="py-2 text-[10px] font-bold text-center rounded-lg border border-transparent peer-checked:bg-white peer-checked:shadow-sm peer-checked:border-slate-200 peer-checked:text-primary text-slate-400 transition-all uppercase tracking-widest">
                                                    {s}
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="btn-secondary flex-1"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="btn-primary flex-1 h-10"
                                >
                                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : editingTask ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TasksPage;
