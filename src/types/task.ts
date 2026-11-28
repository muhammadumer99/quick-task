export type Priority = 'high' | 'medium' | 'low';

export type StatusFilter = 'all' | 'pending' | 'completed';

export type PriorityFilter = 'all' | Priority;

export type SortOption = 'dueDate' | 'priority' | 'newest' | 'alphabetical';

export interface Task {
  id: string;
  title: string;
  notes?: string;
  priority: Priority;
  dueDate: string; // YYYY-MM-DD or empty string
  completed: boolean;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface TaskDraft {
  title: string;
  notes: string;
  priority: Priority;
  dueDate: string;
}
