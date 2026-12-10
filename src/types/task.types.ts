export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export type PlannerTaskCategory = 'Academic' | 'Personal';

export type PlannerTaskPriority = 'High' | 'Medium' | 'Low';

export type PlannerTaskGroup = 'Today' | 'Up next';

export interface PlannerTask {
  category: PlannerTaskCategory;
  completed: boolean;
  course?: string;
  due: string;
  dueAt?: string;
  group: PlannerTaskGroup;
  id: string;
  priority: PlannerTaskPriority;
  title: string;
}

export type NewPlannerTask = Omit<PlannerTask, 'completed' | 'group' | 'id'>;

export type PlannerTaskUpdate = Partial<NewPlannerTask>;

export interface Task {
  completedAt: string | null;
  createdAt: string;
  description: string | null;
  dueAt: string | null;
  id: string;
  priority: TaskPriority;
  status: TaskStatus;
  title: string;
  updatedAt: string;
  userId: string;
}

export interface Reminder {
  createdAt: string;
  id: string;
  isSent: boolean;
  remindAt: string;
  taskId: string | null;
  updatedAt: string;
  userId: string;
}
