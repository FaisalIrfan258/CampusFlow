import { Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

import { AddTaskButton } from '@/components/add-task-button';
import { ProgressCard } from '@/components/progress-card';
import { TaskCard } from '@/components/task-card';
import type { AppRoute } from '@/hooks/use-route';
import { useTaskStore } from '@/store/remote-tasks';
import type { TaskCategory, TaskGroup } from '@/types/task';

type Filter = 'All' | TaskCategory;
const filters: Filter[] = ['All', 'Academic', 'Personal'];
const groups: TaskGroup[] = ['Today', 'Up next'];

interface TasksPageProps {
  navigate: (route: AppRoute) => void;
}

export function TasksPage({ navigate }: TasksPageProps) {
  const tasks = useTaskStore((state) => state.tasks);
  const toggleTask = useTaskStore((state) => state.toggleTask);
  const [filter, setFilter] = useState<Filter>('All');
  const [query, setQuery] = useState('');
  const completed = tasks.filter((task) => task.completed).length;
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const visible = useMemo(() => {
    const search = query.trim().toLowerCase();
    return tasks
      .filter((task) => {
        const matchesFilter = filter === 'All' || task.category === filter;
        const matchesQuery =
          task.title.toLowerCase().includes(search) ||
          (task.course?.toLowerCase().includes(search) ?? false);
        return matchesFilter && matchesQuery;
      })
      .sort((left, right) => {
        if (left.completed !== right.completed) return left.completed ? 1 : -1;
        if (left.dueAt && right.dueAt) {
          return left.dueAt.localeCompare(right.dueAt);
        }
        return left.dueAt ? -1 : right.dueAt ? 1 : 0;
      });
  }, [filter, query, tasks]);

  return (
    <div className="page tasks-page">
      <header className="page-header tasks-header">
        <div>
          <span className="eyebrow">Your workspace</span>
          <h1>Tasks</h1>
          <p>Find the work, choose the next move, keep going.</p>
        </div>
        <button
          aria-label="Add a task"
          className="icon-button dark"
          onClick={() => navigate('add-task')}
          type="button"
        >
          <Plus aria-hidden="true" size={22} />
        </button>
      </header>

      <div className="task-tools">
        <label className="search-field">
          <Search aria-hidden="true" size={20} />
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search task or course"
            type="search"
            value={query}
          />
        </label>
        <div
          className="filter-row"
          role="group"
          aria-label="Task category filter"
        >
          {filters.map((option) => (
            <button
              aria-pressed={filter === option}
              className={
                filter === option ? 'filter-button active' : 'filter-button'
              }
              key={option}
              onClick={() => setFilter(option)}
              type="button"
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <ProgressCard
        completed={completed}
        progress={progress}
        total={tasks.length}
      />

      <div className="task-groups">
        {groups.map((group) => {
          const groupTasks = visible.filter((task) => task.group === group);
          if (!groupTasks.length) return null;
          return (
            <section className="task-group" key={group}>
              <div className="section-heading compact">
                <h2>{group}</h2>
                <span>{groupTasks.length} tasks</span>
              </div>
              <div className="task-list two-column-list">
                {groupTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    onOpen={(id) => navigate(`task/${id}`)}
                    onToggle={toggleTask}
                    task={task}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {!visible.length ? (
        <div className="empty-state large">
          <strong>Nothing matches that view</strong>
          <span>Try another category or a shorter search.</span>
        </div>
      ) : null}

      <AddTaskButton
        className="tasks-add"
        onClick={() => navigate('add-task')}
      />
    </div>
  );
}
