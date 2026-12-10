import { ArrowLeft } from 'lucide-react';

import { TaskEditor } from '@/components/task-editor';
import type { AppRoute } from '@/hooks/use-route';
import { useTaskStore } from '@/store/remote-tasks';

interface AddTaskPageProps {
  navigate: (route: AppRoute) => void;
}

export function AddTaskPage({ navigate }: AddTaskPageProps) {
  const addTask = useTaskStore((state) => state.addTask);

  return (
    <div className="page add-task-page">
      <header className="add-page-header">
        <button
          aria-label="Go back to tasks"
          className="icon-button light"
          onClick={() => navigate('tasks')}
          type="button"
        >
          <ArrowLeft aria-hidden="true" size={21} />
        </button>
        <span>New task</span>
        <span className="header-spacer" />
      </header>

      <div className="form-intro">
        <span className="eyebrow">A clear next step</span>
        <h1>Add what matters.</h1>
        <p>Start with the outcome. You can refine the details later.</p>
      </div>

      <TaskEditor
        onSubmit={(task) => {
          addTask(task);
          navigate('tasks');
        }}
        submitLabel="Add task"
      />
    </div>
  );
}
