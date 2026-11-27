import { useTasksStore } from '@/store/tasks.store';

describe('tasks store', () => {
  it('adds and completes a task', () => {
    const initialCount = useTasksStore.getState().tasks.length;

    useTasksStore.getState().addTask({
      category: 'Academic',
      course: 'Agile Project Management',
      due: 'Tomorrow',
      priority: 'High',
      title: 'Review sprint notes',
    });

    const createdTask = useTasksStore.getState().tasks[0];
    expect(useTasksStore.getState().tasks).toHaveLength(initialCount + 1);
    expect(createdTask.title).toBe('Review sprint notes');
    expect(createdTask.group).toBe('Up next');
    expect(createdTask.completed).toBe(false);

    useTasksStore.getState().toggleTask(createdTask.id);
    expect(useTasksStore.getState().tasks[0].completed).toBe(true);
  });
});
