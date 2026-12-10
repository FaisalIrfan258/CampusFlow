import {
  BookOpen,
  CalendarDays,
  Check,
  Circle,
  Flag,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';

import { TaskEditor } from '@/components/task-editor';
import type { AppRoute } from '@/hooks/use-route';
import { useTaskStore } from '@/store/remote-tasks';

interface TaskDetailsPageProps {
  navigate: (route: AppRoute) => void;
  taskId: string;
}

export function TaskDetailsPage({ navigate, taskId }: TaskDetailsPageProps) {
  const task = useTaskStore((state) =>
    state.tasks.find((candidate) => candidate.id === taskId),
  );
  const isLoading = useTaskStore((state) => state.isLoading);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const toggleTask = useTaskStore((state) => state.toggleTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  if (isLoading) {
    return <div className="empty-state large">Loading task…</div>;
  }

  if (!task) {
    return (
      <div className="page task-details-page">
        <button
          className="text-button back-text-button"
          onClick={() => navigate('tasks')}
          type="button"
        >
          Back to tasks
        </button>
        <div className="empty-state large">
          <strong>This task is no longer here</strong>
          <span>It may have been deleted on this device.</span>
        </div>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="page add-task-page task-details-page">
        <header className="details-topbar">
          <button
            className="text-button back-text-button"
            onClick={() => setIsEditing(false)}
            type="button"
          >
            Cancel editing
          </button>
          <span className="eyebrow">Editing task</span>
        </header>
        <div className="form-intro compact-intro">
          <h1>Make the next step clearer.</h1>
          <p>Changes stay on this device and appear immediately.</p>
        </div>
        <TaskEditor
          initialValue={task}
          onSubmit={(updates) => {
            updateTask(task.id, updates);
            setIsEditing(false);
          }}
          submitLabel="Save changes"
        />
      </div>
    );
  }

  return (
    <div className="page task-details-page">
      <header className="details-topbar">
        <button
          className="text-button back-text-button"
          onClick={() => navigate('tasks')}
          type="button"
        >
          Back to tasks
        </button>
        <button
          className="secondary-button compact-button"
          onClick={() => setIsEditing(true)}
          type="button"
        >
          <Pencil aria-hidden="true" size={17} /> Edit task
        </button>
      </header>

      <article className="task-detail-card">
        <div className="detail-title-row">
          <div>
            <span className={`category-badge ${task.category.toLowerCase()}`}>
              {task.category}
            </span>
            <h1>{task.title}</h1>
            {task.course ? <p>{task.course}</p> : null}
          </div>
          <button
            aria-label={
              task.completed ? 'Mark task incomplete' : 'Mark task complete'
            }
            aria-pressed={task.completed}
            className={
              task.completed ? 'detail-complete checked' : 'detail-complete'
            }
            onClick={() => toggleTask(task.id)}
            type="button"
          >
            {task.completed ? (
              <Check aria-hidden="true" size={23} strokeWidth={3} />
            ) : (
              <Circle aria-hidden="true" size={25} />
            )}
            <span>{task.completed ? 'Completed' : 'Mark complete'}</span>
          </button>
        </div>

        <div className="detail-facts">
          <div>
            <span className="detail-fact-icon">
              <CalendarDays size={19} />
            </span>
            <span>
              <small>Deadline</small>
              <strong>{task.due}</strong>
            </span>
          </div>
          <div>
            <span className="detail-fact-icon">
              <Flag size={19} />
            </span>
            <span>
              <small>Priority</small>
              <strong>{task.priority}</strong>
            </span>
          </div>
          <div>
            <span className="detail-fact-icon">
              <BookOpen size={19} />
            </span>
            <span>
              <small>Context</small>
              <strong>{task.course || 'No context added'}</strong>
            </span>
          </div>
        </div>

        <div className="detail-actions">
          <button
            className="primary-button"
            onClick={() => setIsEditing(true)}
            type="button"
          >
            <Pencil aria-hidden="true" size={17} /> Edit task
          </button>

          {isConfirmingDelete ? (
            <div className="delete-confirm" role="alert">
              <span>
                <strong>Delete this task?</strong>
                <small>This cannot be undone.</small>
              </span>
              <button
                className="danger-button"
                onClick={() => {
                  deleteTask(task.id);
                  navigate('tasks');
                }}
                type="button"
              >
                Yes, delete
              </button>
              <button
                onClick={() => setIsConfirmingDelete(false)}
                type="button"
              >
                Keep task
              </button>
            </div>
          ) : (
            <button
              className="danger-text-button"
              onClick={() => setIsConfirmingDelete(true)}
              type="button"
            >
              <Trash2 aria-hidden="true" size={17} /> Delete task
            </button>
          )}
        </div>
      </article>
    </div>
  );
}
