import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type {
  NewPlannerTask,
  PlannerTask,
  PlannerTaskUpdate,
} from '@/types/task';
import { getLocalDateKey } from '@/utils/date';

const initialTasks: PlannerTask[] = [
  {
    id: 'model-evaluation',
    category: 'Academic',
    course: 'Data Science · Project 02',
    due: 'Today · 17:00',
    priority: 'High',
    title: 'Finish the model evaluation notes',
    group: 'Today',
    completed: false,
  },
  {
    id: 'groceries',
    category: 'Personal',
    due: 'Today · 19:30',
    priority: 'Medium',
    title: 'Pick up groceries for the week',
    group: 'Today',
    completed: false,
  },
  {
    id: 'management-reading',
    category: 'Academic',
    course: 'Management · Chapter 04',
    due: 'Tomorrow',
    priority: 'Low',
    title: 'Read two chapters and annotate',
    group: 'Up next',
    completed: true,
  },
  {
    id: 'sprint-review',
    category: 'Academic',
    course: 'Agile Project Management · Team C',
    due: 'Friday',
    priority: 'Medium',
    title: 'Prepare the sprint review deck',
    group: 'Up next',
    completed: false,
  },
];

interface TaskStore {
  addTask: (task: NewPlannerTask) => void;
  deleteTask: (id: string) => void;
  tasks: PlannerTask[];
  toggleTask: (id: string) => void;
  updateTask: (id: string, updates: PlannerTaskUpdate) => void;
}

function isDueToday(task: NewPlannerTask) {
  return task.dueAt
    ? task.dueAt.slice(0, 10) === getLocalDateKey()
    : task.due.startsWith('Today');
}

export const useTaskStore = create<TaskStore>()(
  persist(
    (set) => ({
      tasks: initialTasks,
      addTask: (task) =>
        set((state) => ({
          tasks: [
            {
              ...task,
              id: crypto.randomUUID(),
              completed: false,
              group: isDueToday(task) ? 'Today' : 'Up next',
            },
            ...state.tasks,
          ],
        })),
      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        })),
      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, completed: !task.completed } : task,
          ),
        })),
      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((task) => {
            if (task.id !== id) return task;
            const updatedTask = { ...task, ...updates };
            return {
              ...updatedTask,
              group: isDueToday(updatedTask) ? 'Today' : 'Up next',
            };
          }),
        })),
    }),
    {
      name: 'campusflow.web.tasks.v1',
      partialize: ({ tasks }) => ({ tasks }),
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
);
