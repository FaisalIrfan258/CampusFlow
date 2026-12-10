import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/use-auth';
import { supabase } from '@/lib/supabase';
import type {
  NewPlannerTask,
  PlannerTask,
  PlannerTaskUpdate,
  TaskCategory,
  TaskPriority,
} from '@/types/task';
import { formatDeadline, getLocalDateKey } from '@/utils/date';

interface TaskRow {
  category: TaskCategory;
  course: string | null;
  due_at: string | null;
  id: string;
  priority: 'high' | 'low' | 'medium';
  status: 'completed' | 'in_progress' | 'todo';
  title: string;
}
interface TaskState {
  addTask: (task: NewPlannerTask) => void;
  deleteTask: (id: string) => void;
  isLoading: boolean;
  tasks: PlannerTask[];
  toggleTask: (id: string) => void;
  updateTask: (id: string, updates: PlannerTaskUpdate) => void;
}
const priorityFromDb = (value: TaskRow['priority']): TaskPriority =>
  value === 'high' ? 'High' : value === 'low' ? 'Low' : 'Medium';
const toIso = (value?: string) =>
  value ? new Date(value).toISOString() : null;
function fromRow(row: TaskRow): PlannerTask {
  const localDue = row.due_at ? new Date(row.due_at) : null;
  const dueAt = localDue
    ? `${getLocalDateKey(localDue)}T${String(localDue.getHours()).padStart(2, '0')}:${String(localDue.getMinutes()).padStart(2, '0')}`
    : undefined;
  return {
    category: row.category,
    completed: row.status === 'completed',
    course: row.course ?? undefined,
    due: dueAt ? formatDeadline(dueAt) : 'No deadline',
    dueAt,
    group:
      localDue && getLocalDateKey(localDue) === getLocalDateKey()
        ? 'Today'
        : 'Up next',
    id: row.id,
    priority: priorityFromDb(row.priority),
    title: row.title,
  };
}

export function useTaskStore<T>(selector: (state: TaskState) => T): T {
  const { session } = useAuth();
  const client = useQueryClient();
  const userId = session?.user.id;
  const queryKey = ['tasks', userId];
  const { data = [], isLoading } = useQuery({
    enabled: Boolean(userId && supabase),
    queryKey,
    queryFn: async () => {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { data: rows, error } = await supabase
        .from('tasks')
        .select('id,title,due_at,priority,status,category,course')
        .order('due_at', { ascending: true, nullsFirst: false });
      if (error) throw error;
      return (rows as TaskRow[]).map(fromRow);
    },
  });
  const refresh = () => client.invalidateQueries({ queryKey });
  const add = useMutation({
    mutationFn: async (task: NewPlannerTask) => {
      if (!supabase || !userId) throw new Error('Sign in before adding tasks.');
      const { error } = await supabase.from('tasks').insert({
        category: task.category,
        course: task.course ?? null,
        due_at: toIso(task.dueAt),
        priority: task.priority.toLowerCase(),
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
      const payload: Record<string, string | null> = {};
      if (updates.title !== undefined) payload.title = updates.title;
      if ('course' in updates) payload.course = updates.course ?? null;
      if (updates.category !== undefined) payload.category = updates.category;
      if (updates.priority !== undefined)
        payload.priority = updates.priority.toLowerCase();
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
