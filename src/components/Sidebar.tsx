import { CheckSquare, CircleCheck, Clock, Flag, Layers } from 'lucide-react';
import { PriorityFilter, StatusFilter } from '../types/task';

interface SidebarProps {
  statusFilter: StatusFilter;
  priorityFilter: PriorityFilter;
  onStatusChange: (status: StatusFilter) => void;
  onPriorityChange: (priority: PriorityFilter) => void;
  counts: {
    all: number;
    pending: number;
    completed: number;
    high: number;
    medium: number;
    low: number;
    overdue: number;
  };
}

export function Sidebar({
  statusFilter,
  priorityFilter,
  onStatusChange,
  onPriorityChange,
  counts,
}: SidebarProps) {
  const completionRate =
    counts.all > 0 ? Math.round((counts.completed / counts.all) * 100) : 0;

  const statusItems: Array<{
    id: StatusFilter;
    label: string;
    count: number;
    icon: typeof Layers;
  }> = [
    { id: 'all', label: 'All Tasks', count: counts.all, icon: Layers },
    { id: 'pending', label: 'Pending', count: counts.pending, icon: Clock },
    { id: 'completed', label: 'Completed', count: counts.completed, icon: CircleCheck },
  ];

  const priorityItems: Array<{
    id: PriorityFilter;
    label: string;
    count: number;
    accentClass: string;
  }> = [
    { id: 'all', label: 'All Priorities', count: counts.all, accentClass: 'text-slate-500' },
    { id: 'high', label: 'High Priority', count: counts.high, accentClass: 'text-red-600' },
    { id: 'medium', label: 'Medium Priority', count: counts.medium, accentClass: 'text-amber-600' },
    { id: 'low', label: 'Low Priority', count: counts.low, accentClass: 'text-blue-600' },
  ];

  return (
    <aside
      aria-label="Task navigation"
      className="hidden lg:flex lg:w-[260px] lg:shrink-0 lg:flex-col lg:justify-between bg-white border-r border-slate-200 px-5 py-6 min-h-screen sticky top-0 max-h-screen"
    >
      <div className="space-y-8">
        {/* Brand Wordmark */}
        <div className="flex items-center gap-2.5 px-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs shrink-0">
            <CheckSquare className="h-4.5 w-4.5" strokeWidth={2.25} />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            QuickTask
          </span>
        </div>

        {/* Status Views */}
        <nav aria-label="Task status views" className="space-y-1">
          <p className="px-2.5 pb-1.5 text-xs font-semibold text-slate-400">
            Views
          </p>
          {statusItems.map((item) => {
            const Icon = item.icon;
            const active = statusFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onStatusChange(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    active ? 'text-blue-700 font-semibold' : 'text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Priority Filter Section */}
        <div className="space-y-1">
          <p className="px-2.5 pb-1.5 text-xs font-semibold text-slate-400">
            Priority
          </p>
          {priorityItems.map((item) => {
            const active = priorityFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onPriorityChange(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
                  <Flag
                    className={`h-3.5 w-3.5 shrink-0 ${
                      active ? 'text-blue-600' : item.accentClass
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    active ? 'text-blue-700 font-semibold' : 'text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Daily Progress Summary */}
      <div className="pt-6 border-t border-slate-100 space-y-3">
        <div className="flex items-baseline justify-between">
          <span className="text-xs font-medium text-slate-600">Completion</span>
          <span className="font-mono text-xs font-medium text-slate-900 tabular-nums">
            {completionRate}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Task completion progress"
          className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden"
        >
          <div
            className="h-full bg-blue-600 transition-all duration-300 ease-out rounded-full"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
          <span>
            {counts.completed} of {counts.all} done
          </span>
          {counts.overdue > 0 && (
            <span className="text-red-600 font-medium">{counts.overdue} overdue</span>
          )}
        </div>
      </div>
    </aside>
  );
}
