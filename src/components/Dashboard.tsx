import {
  ArrowUpDown,
  CheckSquare,
  Flag,
  Plus,
  Search,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  PriorityFilter,
  SortOption,
  StatusFilter,
  Task,
  TaskDraft,
} from '../types/task';
import {
  generateTaskId,
  isTaskDueToday,
  isTaskOverdue,
  loadTasksFromStorage,
  saveTasksToStorage,
  sortTasks,
} from '../utils/tasks';
import { EmptyState } from './EmptyState';
import { ProfileMenu } from './ProfileMenu';
import { Sidebar } from './Sidebar';
import { TaskComposer } from './TaskComposer';
import { TaskModal } from './TaskModal';
import { TaskRow } from './TaskRow';

export interface AuthUserSummary {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

interface DashboardProps {
  user: AuthUserSummary;
  onLogout: () => void;
}

interface UndoToastState {
  message: string;
  previousTasks: Task[];
}

export function Dashboard({ user, onLogout }: DashboardProps) {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage());
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');
  const [searchQuery, setSearchQuery] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [undoToast, setUndoToast] = useState<UndoToastState | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const undoTimerRef = useRef<number | null>(null);

  const displayName =
    user.displayName?.trim() || user.email?.split('@')[0] || 'User';
  const firstName = displayName.split(/\s+/)[0] || displayName;

  // Persist tasks to Local Storage on every change
  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  // Keyboard shortcut: press "/" to focus search when not typing in an input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || isModalOpen) return;
      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName.toLowerCase();
      if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
        return;
      }
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const showUndoToast = (message: string, previousTasks: Task[]) => {
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    setUndoToast({ message, previousTasks });
    undoTimerRef.current = window.setTimeout(() => {
      setUndoToast(null);
    }, 5000);
  };

  const handleUndo = () => {
    if (!undoToast) return;
    setTasks(undoToast.previousTasks);
    setUndoToast(null);
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
  };

  const counts = useMemo(() => {
    let pending = 0;
    let completed = 0;
    let high = 0;
    let medium = 0;
    let low = 0;
    let overdue = 0;
    let dueToday = 0;

    for (const task of tasks) {
      if (task.completed) {
        completed += 1;
      } else {
        pending += 1;
        if (isTaskOverdue(task)) overdue += 1;
        if (isTaskDueToday(task)) dueToday += 1;
      }
      if (task.priority === 'high') high += 1;
      else if (task.priority === 'medium') medium += 1;
      else low += 1;
    }

    return {
      all: tasks.length,
      pending,
      completed,
      high,
      medium,
      low,
      overdue,
      dueToday,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = tasks.filter((task) => {
      if (statusFilter === 'pending' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      if (query) {
        const titleMatch = task.title.toLowerCase().includes(query);
        const notesMatch = (task.notes ?? '').toLowerCase().includes(query);
        if (!titleMatch && !notesMatch) return false;
      }
      return true;
    });
    return sortTasks(filtered, sortBy);
  }, [tasks, statusFilter, priorityFilter, searchQuery, sortBy]);

  const handleAddTask = (draft: TaskDraft) => {
    const now = new Date().toISOString();
    const newTask: Task = {
      id: generateTaskId(),
      title: draft.title,
      notes: draft.notes,
      priority: draft.priority,
      dueDate: draft.dueDate,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [newTask, ...prev]);
    if (statusFilter === 'completed') {
      setStatusFilter('all');
    }
  };

  const handleSaveModal = (draft: TaskDraft, taskId?: string) => {
    const now = new Date().toISOString();
    if (taskId) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId
            ? {
                ...task,
                title: draft.title,
                notes: draft.notes,
                priority: draft.priority,
                dueDate: draft.dueDate,
                updatedAt: now,
              }
            : task
        )
      );
    } else {
      handleAddTask(draft);
    }
  };

  const handleToggleComplete = (id: string) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed, updatedAt: now }
          : task
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    const previous = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== id));
    showUndoToast(`Deleted "${target.title}"`, previous);
  };

  const handleClearCompleted = () => {
    if (counts.completed === 0) return;
    const previous = tasks;
    setTasks((prev) => prev.filter((t) => !t.completed));
    showUndoToast(
      `Cleared ${counts.completed} completed ${counts.completed === 1 ? 'task' : 'tasks'}`,
      previous
    );
  };

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setPriorityFilter('all');
    setStatusFilter('all');
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 || priorityFilter !== 'all';

  const viewTitle =
    statusFilter === 'all'
      ? 'All Tasks'
      : statusFilter === 'pending'
      ? 'Pending Tasks'
      : 'Completed Tasks';

  const statusTabs: Array<{ id: StatusFilter; label: string; count: number }> = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'pending', label: 'Pending', count: counts.pending },
    { id: 'completed', label: 'Completed', count: counts.completed },
  ];

  const todayDisplay = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <Sidebar
        statusFilter={statusFilter}
        priorityFilter={priorityFilter}
        onStatusChange={setStatusFilter}
        onPriorityChange={setPriorityFilter}
        counts={counts}
      />

      {/* Mobile Sticky Top Header (h-14, well under 15% mobile viewport cap) */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
            <CheckSquare className="h-4 w-4" strokeWidth={2.25} />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            QuickTask
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Plus className="h-4 w-4" />
            <span>New Task</span>
          </button>

          <ProfileMenu
            displayName={displayName}
            email={user.email}
            photoURL={user.photoURL}
            onLogout={onLogout}
            compact
          />
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 min-w-0">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 space-y-6">
          {/* Workspace Title, Greeting & Profile Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium">
                <span className="text-blue-600 tabular-nums">{todayDisplay}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-slate-600">Welcome back, {firstName}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                {viewTitle}
              </h1>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-500 tabular-nums">
                <span>{counts.pending} pending</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>{counts.dueToday} due today</span>
                {counts.overdue > 0 && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-red-600 font-medium">
                      {counts.overdue} overdue
                    </span>
                  </>
                )}
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>{counts.completed} completed</span>
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleOpenCreateModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <Plus className="h-4 w-4" />
                <span>New Task</span>
              </button>

              <ProfileMenu
                displayName={displayName}
                email={user.email}
                photoURL={user.photoURL}
                onLogout={onLogout}
              />
            </div>
          </div>

          {/* Quick Add Composer */}
          <TaskComposer onAddTask={handleAddTask} />

          {/* Search, Status Tabs, Priority & Sort Toolbar */}
          <section aria-label="Search and filter tasks" className="space-y-3">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              {/* Search Bar */}
              <div className="relative flex-1 min-w-0">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks or notes..."
                  aria-label="Search tasks"
                  className="w-full rounded-lg border border-slate-200 bg-white pl-10 pr-9 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15 min-h-[42px]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center h-7 w-7 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Priority & Sort Controls */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="relative flex-1 sm:flex-initial">
                  <Flag className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <select
                    value={priorityFilter}
                    onChange={(e) =>
                      setPriorityFilter(e.target.value as PriorityFilter)
                    }
                    aria-label="Filter by priority"
                    className="w-full sm:w-auto appearance-none rounded-lg border border-slate-200 bg-white pl-8 pr-7 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15 min-h-[42px] cursor-pointer"
                  >
                    <option value="all">All Priorities</option>
                    <option value="high">High Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="low">Low Priority</option>
                  </select>
                </div>

                <div className="relative flex-1 sm:flex-initial">
                  <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    aria-label="Sort tasks"
                    className="w-full sm:w-auto appearance-none rounded-lg border border-slate-200 bg-white pl-8 pr-7 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15 min-h-[42px] cursor-pointer"
                  >
                    <option value="dueDate">Sort: Due Date</option>
                    <option value="priority">Sort: Priority</option>
                    <option value="newest">Sort: Newest</option>
                    <option value="alphabetical">Sort: A–Z</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Status Segmented Tabs + Clear Completed */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Filter tasks by status"
                className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
              >
                {statusTabs.map((tab) => {
                  const active = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStatusFilter(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        active
                          ? 'bg-white text-blue-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          active ? 'text-blue-600' : 'text-slate-400'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
                  >
                    Reset filters
                  </button>
                )}

                {counts.completed > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCompleted}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear completed</span>
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Task List Container */}
          <section aria-label="Task list">
            {filteredTasks.length === 0 ? (
              <EmptyState
                hasAnyTasks={tasks.length > 0}
                hasActiveFilters={hasActiveFilters}
                statusFilter={statusFilter}
                onResetFilters={handleResetFilters}
                onAddNewTask={handleOpenCreateModal}
              />
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <ul className="divide-y divide-slate-100">
                  {filteredTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      onToggleComplete={handleToggleComplete}
                      onEdit={handleOpenEditModal}
                      onDelete={handleDeleteTask}
                    />
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Add / Edit Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        editingTask={editingTask}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveModal}
      />

      {/* Non-intrusive Undo Toast */}
      {undoToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-40 flex items-center justify-between gap-4 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg sm:min-w-[280px] sm:max-w-sm"
        >
          <span className="text-sm truncate">{undoToast.message}</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-blue-300 hover:text-white hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={() => setUndoToast(null)}
              aria-label="Dismiss notification"
              className="inline-flex items-center justify-center h-7 w-7 text-slate-400 hover:text-white rounded-md"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
