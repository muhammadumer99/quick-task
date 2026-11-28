import { AlertCircle, Calendar, Check, Flag, Pencil, Trash2 } from 'lucide-react';
import { Task } from '../types/task';
import { formatDueDate, PRIORITY_META } from '../utils/tasks';

interface TaskRowProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function TaskRow({ task, onToggleComplete, onEdit, onDelete }: TaskRowProps) {
  const priorityInfo = PRIORITY_META[task.priority];
  const dueInfo = formatDueDate(task.dueDate, task.completed);

  const dueColorClass =
    dueInfo.tone === 'overdue'
      ? 'text-red-600 font-medium'
      : dueInfo.tone === 'today'
      ? 'text-blue-700 font-medium'
      : 'text-slate-500';

  return (
    <li className="group flex items-start justify-between gap-3 px-4 py-3.5 sm:px-5 hover:bg-slate-50/70 transition-colors duration-150">
      <div className="flex items-start gap-3 min-w-0 flex-1">
        {/* Accessible 44x44 touch target wrapping visual checkbox */}
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={
            task.completed
              ? `Mark "${task.title}" as pending`
              : `Mark "${task.title}" as completed`
          }
          onClick={() => onToggleComplete(task.id)}
          className="flex items-center justify-center h-11 w-11 -m-2.5 shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-150 ${
              task.completed
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'border-slate-300 bg-white group-hover:border-blue-500'
            }`}
          >
            {task.completed && <Check className="h-3.5 w-3.5" strokeWidth={2.75} />}
          </span>
        </button>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-baseline gap-2">
            <span
              className={`text-[15px] font-medium leading-snug break-words transition-colors duration-150 ${
                task.completed ? 'line-through text-slate-400' : 'text-slate-900'
              }`}
            >
              {task.title}
            </span>
          </div>

          {task.notes && (
            <p
              className={`text-sm leading-relaxed break-words ${
                task.completed ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {task.notes}
            </p>
          )}

          {/* Clean unboxed metadata row with typographic separators */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-xs">
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                task.completed ? 'text-slate-400' : priorityInfo.textClass
              }`}
            >
              <Flag className="h-3 w-3 shrink-0" />
              <span>{priorityInfo.label}</span>
            </span>

            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>

            <span
              className={`inline-flex items-center gap-1 tabular-nums ${
                task.completed ? 'text-slate-400' : dueColorClass
              }`}
            >
              {dueInfo.tone === 'overdue' && !task.completed ? (
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-600" />
              ) : (
                <Calendar className="h-3 w-3 shrink-0" />
              )}
              <span>{dueInfo.label}</span>
            </span>

            {task.completed && (
              <>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-emerald-700 font-medium">Completed</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-1 shrink-0 sm:opacity-75 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit "${task.title}"`}
          title="Edit task"
          className="inline-flex items-center justify-center h-10 w-10 sm:h-9 sm:w-9 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete "${task.title}"`}
          title="Delete task"
          className="inline-flex items-center justify-center h-10 w-10 sm:h-9 sm:w-9 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}
