export interface Task {
  id: string;
  title: string;
  description?: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  timeBudget: number; // in minutes
  timeSpent: number; // in minutes
  isActive: boolean;
  isCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  tags: string[];
  icon?: string;
  allocation?: TaskAllocation;
  frequency?: string; // e.g., Daily, Weekly, Fortnightly, Monthly
}

export type TaskAllocation =
  | { type: 'week' | 'month' | 'year' }
  | { type: 'custom'; start: Date; end: Date };

export interface TaskCategory {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface TaskTimeEntry {
  id: string;
  taskId: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // in minutes
  notes?: string;
}

export interface TaskFilters {
  category?: string;
  priority?: 'low' | 'medium' | 'high';
  status?: 'active' | 'completed' | 'all';
  dateRange?: {
    start: Date;
    end: Date;
  };
} 