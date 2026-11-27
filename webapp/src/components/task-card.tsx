import { CalendarDays, Check } from 'lucide-react';

import type { PlannerTask } from '@/types/task';

interface TaskCardProps {
  onToggle: (id: string) => void;
  task: PlannerTask;
}

export function TaskCard({ onToggle, task }: TaskCardProps) {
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

      <div className="task-body">
        <div className="task-heading">
          <h3>{task.title}</h3>
          <span className={`category-badge ${task.category.toLowerCase()}`}>
            {task.category}
          </span>
        </div>
        {task.course ? <p className="task-course">{task.course}</p> : null}
        <div className="task-meta">
          <span className={`priority ${task.priority.toLowerCase()}`}>
            <i /> {task.priority} priority
          </span>
          <span>
            <CalendarDays aria-hidden="true" size={14} /> {task.due}
          </span>
        </div>
      </div>
    </article>
  );
}
