import { CalendarDays, Check } from 'lucide-react';

import { AddTaskButton } from '@/components/add-task-button';
import { OverviewCard } from '@/components/overview-card';
import { TaskCard } from '@/components/task-card';
import type { AppRoute } from '@/hooks/use-route';
import { useAuth } from '@/hooks/use-auth';
import { useTaskStore } from '@/store/remote-tasks';
import { formatToday } from '@/utils/date';

interface DashboardPageProps {
  navigate: (route: AppRoute) => void;
}

export function DashboardPage({ navigate }: DashboardPageProps) {
  const { session } = useAuth();
  const firstName =
    typeof session?.user.user_metadata.full_name === 'string'
      ? session.user.user_metadata.full_name.trim().split(/\s+/)[0]
      : 'Student';
  const tasks = useTaskStore((state) => state.tasks);
  const toggleTask = useTaskStore((state) => state.toggleTask);
  const completed = tasks.filter((task) => task.completed).length;
  const openTasks = tasks.filter((task) => !task.completed);
  const todayTasks = openTasks
    .filter((task) => task.group === 'Today')
    .slice(0, 3);
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  return (
    <div className="page dashboard-page">
      <header className="page-header dashboard-header">
        <div>
          <span className="eyebrow">{formatToday()}</span>
          <h1>Hey, {firstName}.</h1>
          <p>Here’s the clearest path through your week.</p>
        </div>
        <div className="avatar" aria-label={`${firstName} profile`}>
          {firstName.slice(0, 2).toUpperCase()}
        </div>
      </header>

      <div className="dashboard-grid">
        <OverviewCard
          completed={completed}
          progress={progress}
          remaining={tasks.length - completed}
          total={tasks.length}
        />

        <div className="summary-grid">
          <article className="summary-card">
            <span className="summary-icon green">
              <CalendarDays size={20} />
            </span>
            <strong>{String(openTasks.length).padStart(2, '0')}</strong>
            <span>Still to do</span>
          </article>
          <article className="summary-card">
            <span className="summary-icon lavender">
              <Check size={20} />
            </span>
            <strong>{String(completed).padStart(2, '0')}</strong>
            <span>Finished</span>
          </article>
        </div>
      </div>

      <section className="focus-section">
        <div className="section-heading">
          <div>
            <h2>Today’s focus</h2>
            <p>Tap the circle when something is done.</p>
          </div>
          <button
            className="text-button"
            onClick={() => navigate('tasks')}
            type="button"
          >
            See all
          </button>
        </div>

        <div className="task-list two-column-list">
          {todayTasks.length ? (
            todayTasks.map((task) => (
              <TaskCard
                key={task.id}
                onOpen={(id) => navigate(`task/${id}`)}
                onToggle={toggleTask}
                task={task}
              />
            ))
          ) : (
            <div className="empty-state">
              <strong>Today is clear</strong>
              <span>Add something only if it genuinely matters.</span>
            </div>
          )}
        </div>
        <AddTaskButton
          className="dashboard-add"
          onClick={() => navigate('add-task')}
        />
      </section>
    </div>
  );
}
