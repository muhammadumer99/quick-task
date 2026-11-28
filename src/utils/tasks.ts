import { Priority, SortOption, Task } from '../types/task';

const STORAGE_KEY = 'quicktask_tasks_v1';
const INITIALIZED_KEY = 'quicktask_initialized_v1';

export function getLocalDateString(offsetDays = 0): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateStr: string): Date | null {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return null;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function isTaskOverdue(task: Task): boolean {
  if (task.completed || !task.dueDate) {
    return false;
  }
  const todayStr = getLocalDateString(0);
  return task.dueDate < todayStr;
}

export function isTaskDueToday(task: Task): boolean {
  if (!task.dueDate) {
    return false;
  }
  return task.dueDate === getLocalDateString(0);
}

export function formatDueDate(dateStr: string, completed: boolean): {
  label: string;
  tone: 'overdue' | 'today' | 'upcoming' | 'none';
} {
  if (!dateStr) {
    return { label: 'No due date', tone: 'none' };
  }

  const todayStr = getLocalDateString(0);
  const tomorrowStr = getLocalDateString(1);
  const yesterdayStr = getLocalDateString(-1);

  if (!completed && dateStr < todayStr) {
    if (dateStr === yesterdayStr) {
      return { label: 'Overdue · Yesterday', tone: 'overdue' };
    }
    const parsed = parseLocalDate(dateStr);
    const formatted = parsed
      ? parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : dateStr;
    return { label: `Overdue · ${formatted}`, tone: 'overdue' };
  }

  if (dateStr === todayStr) {
    return { label: 'Due Today', tone: completed ? 'upcoming' : 'today' };
  }

  if (dateStr === tomorrowStr) {
    return { label: 'Due Tomorrow', tone: 'upcoming' };
  }

  const parsed = parseLocalDate(dateStr);
  if (!parsed) {
    return { label: dateStr, tone: 'upcoming' };
  }

  const sameYear = parsed.getFullYear() === new Date().getFullYear();
  const formatted = parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });

  return { label: `Due ${formatted}`, tone: 'upcoming' };
}

export const PRIORITY_RANK: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export const PRIORITY_META: Record<
  Priority,
  { label: string; shortLabel: string; textClass: string; dotClass: string }
> = {
  high: {
    label: 'High priority',
    shortLabel: 'High',
    textClass: 'text-red-600',
    dotClass: 'text-red-600',
  },
  medium: {
    label: 'Medium priority',
    shortLabel: 'Medium',
    textClass: 'text-amber-600',
    dotClass: 'text-amber-600',
  },
  low: {
    label: 'Low priority',
    shortLabel: 'Low',
    textClass: 'text-blue-600',
    dotClass: 'text-blue-600',
  },
};

export function sortTasks(tasks: Task[], sortBy: SortOption): Task[] {
  return [...tasks].sort((a, b) => {
    // Keep pending tasks above completed tasks when viewing 'all' unless sorted strictly by newest/alpha
    if (sortBy === 'dueDate') {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (a.dueDate && b.dueDate) {
        const cmp = a.dueDate.localeCompare(b.dueDate);
        if (cmp !== 0) return cmp;
      } else if (a.dueDate) {
        return -1;
      } else if (b.dueDate) {
        return 1;
      }
      const pCmp = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      if (pCmp !== 0) return pCmp;
      return b.createdAt.localeCompare(a.createdAt);
    }

    if (sortBy === 'priority') {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const pCmp = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      if (pCmp !== 0) return pCmp;
      if (a.dueDate && b.dueDate) {
        const dCmp = a.dueDate.localeCompare(b.dueDate);
        if (dCmp !== 0) return dCmp;
      } else if (a.dueDate) {
        return -1;
      } else if (b.dueDate) {
        return 1;
      }
      return b.createdAt.localeCompare(a.createdAt);
    }

    if (sortBy === 'alphabetical') {
      return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
    }

    // newest
    return b.createdAt.localeCompare(a.createdAt);
  });
}

function getStarterTasks(): Task[] {
  const now = new Date();
  const iso = (offsetMinutes: number) =>
    new Date(now.getTime() - offsetMinutes * 60_000).toISOString();

  return [
    {
      id: 'starter-1',
      title: 'Finalize sprint priorities and review blockers',
      notes: 'Align on deliverables before the 10:30 AM team standup.',
      priority: 'high',
      dueDate: getLocalDateString(0),
      completed: false,
      createdAt: iso(180),
      updatedAt: iso(180),
    },
    {
      id: 'starter-2',
      title: 'Send revised proposal to client stakeholders',
      notes: 'Include updated timeline and Q1 budget breakdown.',
      priority: 'high',
      dueDate: getLocalDateString(1),
      completed: false,
      createdAt: iso(150),
      updatedAt: iso(150),
    },
    {
      id: 'starter-3',
      title: 'Audit mobile checkout flow on staging',
      notes: 'Verify form validation and keyboard focus states on iOS Safari.',
      priority: 'medium',
      dueDate: getLocalDateString(2),
      completed: false,
      createdAt: iso(120),
      updatedAt: iso(120),
    },
    {
      id: 'starter-4',
      title: 'Organize design system icon library',
      notes: '',
      priority: 'low',
      dueDate: getLocalDateString(5),
      completed: false,
      createdAt: iso(90),
      updatedAt: iso(90),
    },
    {
      id: 'starter-5',
      title: 'Morning inbox triage and calendar check',
      notes: 'Confirmed all meeting invites for the week.',
      priority: 'medium',
      dueDate: getLocalDateString(0),
      completed: true,
      createdAt: iso(240),
      updatedAt: iso(45),
    },
  ];
}

export function loadTasksFromStorage(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const initialized = localStorage.getItem(INITIALIZED_KEY);

    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is Task =>
            typeof item === 'object' &&
            item !== null &&
            typeof item.id === 'string' &&
            typeof item.title === 'string' &&
            (item.priority === 'high' || item.priority === 'medium' || item.priority === 'low') &&
            typeof item.completed === 'boolean'
        );
      }
    }

    if (!initialized) {
      const starter = getStarterTasks();
      localStorage.setItem(INITIALIZED_KEY, 'true');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(starter));
      return starter;
    }

    return [];
  } catch {
    return [];
  }
}

export function saveTasksToStorage(tasks: Task[]): void {
  try {
    localStorage.setItem(INITIALIZED_KEY, 'true');
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
