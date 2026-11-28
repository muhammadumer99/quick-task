import { Calendar, ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Priority, TaskDraft } from '../types/task';
import { getLocalDateString } from '../utils/tasks';

interface TaskComposerProps {
  onAddTask: (draft: TaskDraft) => void;
}

export function TaskComposer({ onAddTask }: TaskComposerProps) {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState(getLocalDateString(0));
  const [showNotes, setShowNotes] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    onAddTask({
      title: trimmed,
      notes: notes.trim(),
      priority,
      dueDate,
    });

    setTitle('');
    setNotes('');
    setShowNotes(false);
  };

  const priorities: Array<{ value: Priority; label: string }> = [
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
  ];

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Quick add task"
      className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new task for today..."
          aria-label="New task title"
          maxLength={140}
          className="flex-1 min-w-0 bg-transparent text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none py-1.5"
        />

        <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
          <button
            type="button"
            onClick={() => setShowNotes((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <span>Notes</span>
            {showNotes ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="submit"
            disabled={!title.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {showNotes && (
        <div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional details or checklist notes..."
            aria-label="New task notes"
            rows={2}
            maxLength={500}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none resize-none"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
        {/* Priority Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Priority</span>
          <div
            role="group"
            aria-label="Task priority"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
          >
            {priorities.map((p) => {
              const active = priority === p.value;
              return (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPriority(p.value)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Due Date Input */}
        <div className="flex items-center gap-2">
          <label
            htmlFor="quick-due-date"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 whitespace-nowrap"
          >
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>Due</span>
          </label>
          <input
            id="quick-due-date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="font-mono text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 tabular-nums focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>
    </form>
  );
}
