import { CalendarDays, Check, Pencil } from 'lucide-react';

import type { PlannerTask } from '@/types/task';

interface TaskCardProps {
  onOpen: (id: string) => void;
  onToggle: (id: string) => void;
  task: PlannerTask;
}

export function TaskCard({ onOpen, onToggle, task }: TaskCardProps) {
  return (
    <article className={task.completed ? 'task-card completed' : 'task-card'}>
      <button
        aria-label={
          task.completed
            ? `Mark ${task.title} incomplete`
            : `Complete ${task.title}`
        }
        aria-pressed={task.completed}
        className={task.completed ? 'task-check checked' : 'task-check'}
        onClick={() => onToggle(task.id)}
        type="button"
      >
        {task.completed ? (
          <Check aria-hidden="true" size={15} strokeWidth={3} />
        ) : null}
      </button>

      <button
        aria-label={`View and edit ${task.title}`}
        className="task-body task-open"
        onClick={() => onOpen(task.id)}
        type="button"
      >
        <div className="task-heading">
          <h3>{task.title}</h3>
          <span className="task-edit-cue">
            <Pencil aria-hidden="true" size={14} /> Edit
          </span>
        </div>
        {task.course ? <p className="task-course">{task.course}</p> : null}
        <div className="task-meta">
          <span className="task-meta-cluster">
            <span className={`category-badge ${task.category.toLowerCase()}`}>
              {task.category}
            </span>
            <span className={`priority ${task.priority.toLowerCase()}`}>
              <i /> {task.priority}
            </span>
          </span>
          <span className="task-due">
            <CalendarDays aria-hidden="true" size={15} /> {task.due}
          </span>
        </div>
      </button>
    </article>
  );
}
