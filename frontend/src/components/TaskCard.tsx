import React from 'react';
import { CheckCircle2, Edit2, Trash2 } from 'lucide-react';

interface Task {
    id: string;
    title: string;
    description: string;
    status: 'PENDING' | 'COMPLETED';
    createdAt: string;
}

interface TaskCardProps {
    task: Task;
    onToggle: (task: Task) => void;
    onEdit: (task: Task) => void;
    onDelete: (id: string) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onToggle, onEdit, onDelete }) => {
    const isCompleted = task.status === 'COMPLETED';

    return (
        <div
            data-testid="task-card"
            className={`simple-card simple-card-hover p-5 flex flex-col gap-4 ${isCompleted ? 'bg-slate-50/50' : ''}`}
        >
            <div className="flex items-start justify-between gap-3">
                <button
                    onClick={() => onToggle(task)}
                    className={`shrink-0 transition-colors ${isCompleted ? 'text-emerald-500' : 'text-slate-300 hover:text-primary'}`}
                >
                    <CheckCircle2 className={`w-5 h-5 ${isCompleted ? 'fill-emerald-50' : ''}`} />
                </button>
                <div className="flex-1 min-w-0">
                    <h3 className={`text-sm font-bold truncate ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-900 font-bold'}`}>
                        {task.title}
                    </h3>
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => onEdit(task)}
                        className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                    >
                        <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                        onClick={() => onDelete(task.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            <p className={`text-xs leading-relaxed line-clamp-2 min-h-[2.5rem] ${isCompleted ? 'text-slate-400' : 'text-slate-500'}`}>
                {task.description}
            </p>

            <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-100">
                <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${isCompleted ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                        {task.status}
                    </span>
                </div>
                <span className="text-[10px] text-slate-400 tabular-nums">
                    {new Date(task.createdAt).toLocaleDateString()}
                </span>
            </div>
        </div>
    );
};

export default TaskCard;
