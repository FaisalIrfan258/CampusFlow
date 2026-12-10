import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/use-auth';
import { supabase } from '@/lib/supabase';
import type {
  Database,
  NewPlannerTask,
  PlannerTask,
  PlannerTaskUpdate,
} from '@/types';

type TaskRow = Database['public']['Tables']['tasks']['Row'];
interface TasksState {
  addTask: (task: NewPlannerTask) => void;
  deleteTask: (id: string) => void;
  isLoading: boolean;
  tasks: PlannerTask[];
  toggleTask: (id: string) => void;
  updateTask: (id: string, updates: PlannerTaskUpdate) => void;
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function toIso(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function dueLabel(value: string | null) {
  if (!value) return 'No deadline';
  const date = new Date(value);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const time = date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
  if (dateKey(date) === dateKey(today)) return `Today, ${time}`;
  if (dateKey(date) === dateKey(tomorrow)) return `Tomorrow, ${time}`;
  return `${date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}, ${time}`;
}

function fromRow(row: TaskRow): PlannerTask {
  const dueDate = row.due_at ? new Date(row.due_at) : null;
  const dueAt = dueDate
    ? `${dateKey(dueDate)}T${String(dueDate.getHours()).padStart(2, '0')}:${String(dueDate.getMinutes()).padStart(2, '0')}`
    : undefined;
  return {
    category: row.category,
    completed: row.status === 'completed',
    course: row.course ?? undefined,
    due: dueLabel(row.due_at),
    dueAt,
    group:
      dueDate && dateKey(dueDate) === dateKey(new Date()) ? 'Today' : 'Up next',
    id: row.id,
    priority:
      row.priority === 'high'
        ? 'High'
        : row.priority === 'low'
          ? 'Low'
          : 'Medium',
    title: row.title,
  };
}

export function useTasksStore<T>(selector: (state: TasksState) => T): T {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const userId = session?.user.id;
  const queryKey = ['tasks', userId];
  const { data = [], isLoading } = useQuery({
    enabled: Boolean(userId && supabase),
    queryKey,
    queryFn: async () => {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { data: rows, error } = await supabase
        .from('tasks')
        .select('*')
        .order('due_at', { ascending: true, nullsFirst: false });
      if (error) throw error;
      return rows.map(fromRow);
    },
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey });
  const add = useMutation({
    mutationFn: async (task: NewPlannerTask) => {
      if (!supabase || !userId) throw new Error('Sign in before adding tasks.');
      const { error } = await supabase.from('tasks').insert({
        category: task.category,
        course: task.course ?? null,
        due_at: toIso(task.dueAt),
        priority: task.priority.toLowerCase() as 'high' | 'low' | 'medium',
        status: 'todo',
        title: task.title,
        user_id: userId,
      });
      if (error) throw error;
    },
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { error } = await supabase.from('tasks').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });
  const update = useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: PlannerTaskUpdate;
    }) => {
      if (!supabase) throw new Error('Supabase is not configured.');
      const payload: Database['public']['Tables']['tasks']['Update'] = {};
      if (updates.title !== undefined) payload.title = updates.title;
      if ('course' in updates) payload.course = updates.course ?? null;
      if (updates.category !== undefined) payload.category = updates.category;
      if (updates.priority !== undefined)
        payload.priority = updates.priority.toLowerCase() as
          'high' | 'low' | 'medium';
      if (updates.dueAt !== undefined) payload.due_at = toIso(updates.dueAt);
      const { error } = await supabase
        .from('tasks')
        .update(payload)
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });
  const toggle = useMutation({
    mutationFn: async (id: string) => {
      if (!supabase) throw new Error('Supabase is not configured.');
      const completed = !data.find((task) => task.id === id)?.completed;
      const { error } = await supabase
        .from('tasks')
        .update({
          completed_at: completed ? new Date().toISOString() : null,
          status: completed ? 'completed' : 'todo',
        })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });
  return selector({
    addTask: (task) => add.mutate(task),
    deleteTask: (id) => remove.mutate(id),
    isLoading,
    tasks: data,
    toggleTask: (id) => toggle.mutate(id),
    updateTask: (id, updates) => update.mutate({ id, updates }),
  });
}
