export type TaskCategory = 'Academic' | 'Personal';

export type TaskPriority = 'High' | 'Medium' | 'Low';

export type TaskGroup = 'Today' | 'Up next';

export interface PlannerTask {
  category: TaskCategory;
  completed: boolean;
  course?: string;
  due: string;
  dueAt?: string;
  group: TaskGroup;
  id: string;
  priority: TaskPriority;
  title: string;
}

export type NewPlannerTask = Omit<PlannerTask, 'completed' | 'group' | 'id'>;

export type PlannerTaskUpdate = Partial<NewPlannerTask>;
