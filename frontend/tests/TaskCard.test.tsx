import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import TaskCard from '../src/components/TaskCard';
import React from 'react';

const mockTask = {
    id: '1',
    title: 'Test Task',
    description: 'Test Description',
    status: 'PENDING' as const,
    createdAt: new Date().toISOString(),
};

describe('TaskCard Component', () => {
    const onToggle = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    it('renders task details correctly', () => {
        render(
            <TaskCard
                task={mockTask}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
            />
        );

        expect(screen.getByText('Test Task')).toBeInTheDocument();
        expect(screen.getByText('Test Description')).toBeInTheDocument();
        expect(screen.getByText('PENDING')).toBeInTheDocument();
    });

    it('calls onToggle when status button is clicked', () => {
        render(
            <TaskCard
                task={mockTask}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
            />
        );

        const toggleBtn = screen.getByLabelText('Toggle status');
        fireEvent.click(toggleBtn);
        expect(onToggle).toHaveBeenCalledWith(mockTask);
    });

    it('calls onDelete when delete button is clicked', () => {
        render(
            <TaskCard
                task={mockTask}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
            />
        );

        const deleteBtn = screen.getByLabelText('Delete task');
        fireEvent.click(deleteBtn);
        expect(onDelete).toHaveBeenCalledWith(mockTask.id);
    });
});
