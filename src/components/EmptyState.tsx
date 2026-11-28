import { CheckCircle2, Plus, RotateCcw, Search } from 'lucide-react';
import { StatusFilter } from '../types/task';

interface EmptyStateProps {
  hasAnyTasks: boolean;
  hasActiveFilters: boolean;
  statusFilter: StatusFilter;
  onResetFilters: () => void;
  onAddNewTask: () => void;
}

export function EmptyState({
  hasAnyTasks,
  hasActiveFilters,
  statusFilter,
  onResetFilters,
  onAddNewTask,
}: EmptyStateProps) {
  if (!hasAnyTasks) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-6 py-14 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 mb-4">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="font-display text-base font-semibold text-slate-900">
          Your task list is clear
        </h3>
        <p className="mt-1.5 text-sm text-slate-500 max-w-sm mx-auto">
          Add your first task above or create a detailed task with a priority and due date.
        </p>
        <div className="mt-5">
          <button
            type="button"
            onClick={onAddNewTask}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            <span>Create First Task</span>
          </button>
        </div>
      </div>
    );
  }

  if (hasActiveFilters) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-6 py-14 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 mb-4">
          <Search className="h-5 w-5" />
        </div>
        <h3 className="font-display text-base font-semibold text-slate-900">
          No matching tasks
        </h3>
        <p className="mt-1.5 text-sm text-slate-500 max-w-sm mx-auto">
          Nothing matched your current search or filter combination.
        </p>
        <div className="mt-5">
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>
    );
  }

  const message =
    statusFilter === 'completed'
      ? 'Completed tasks will appear here once you check off an item.'
      : 'All of your tasks are currently completed.';

  return (
    <div className="bg-white border border-slate-200 rounded-xl px-6 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 mb-4">
        <CheckCircle2 className="h-6 w-6" />
      </div>
      <h3 className="font-display text-base font-semibold text-slate-900">
        {statusFilter === 'completed' ? 'No completed tasks yet' : 'No pending tasks'}
      </h3>
      <p className="mt-1.5 text-sm text-slate-500 max-w-sm mx-auto">{message}</p>
    </div>
  );
}
