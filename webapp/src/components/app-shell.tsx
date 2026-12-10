import { LayoutDashboard, ListTodo, Plus } from 'lucide-react';
import type { ReactNode } from 'react';

import type { AppRoute } from '@/hooks/use-route';
import { useAuth } from '@/hooks/use-auth';

interface AppShellProps {
  children: ReactNode;
  navigate: (route: AppRoute) => void;
  route: AppRoute;
}

const navigation = [
  { label: 'Dashboard', route: 'dashboard' as const, icon: LayoutDashboard },
  { label: 'Tasks', route: 'tasks' as const, icon: ListTodo },
];

export function AppShell({ children, navigate, route }: AppShellProps) {
  const isTasksRoute = route === 'tasks' || route.startsWith('task/');
  const { session, signOut } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button
          className="brand brand-button"
          onClick={() => navigate('dashboard')}
          type="button"
        >
          <span className="brand-mark">CF</span>
          <span>
            <strong>CampusFlow</strong>
            <small>Study, with direction</small>
          </span>
        </button>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          {navigation.map(({ icon: Icon, label, route: target }) => (
            <button
              aria-current={
                route === target || (target === 'tasks' && isTasksRoute)
                  ? 'page'
                  : undefined
              }
              className={
                route === target || (target === 'tasks' && isTasksRoute)
                  ? 'nav-item active'
                  : 'nav-item'
              }
              key={target}
              onClick={() => navigate(target)}
              type="button"
            >
              <Icon aria-hidden="true" size={20} strokeWidth={2.2} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-note">
          <span className="eyebrow">Synced securely</span>
          <p>{session?.user.email}</p>
          <button
            className="text-button"
            onClick={() => navigate('change-password')}
            type="button"
          >
            Change password
          </button>
          <button
            className="text-button"
            onClick={() => void signOut()}
            type="button"
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className="main-content">{children}</main>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {navigation.map(({ icon: Icon, label, route: target }) => (
          <button
            aria-current={
              route === target || (target === 'tasks' && isTasksRoute)
                ? 'page'
                : undefined
            }
            className={
              route === target || (target === 'tasks' && isTasksRoute)
                ? 'mobile-nav-item active'
                : 'mobile-nav-item'
            }
            key={target}
            onClick={() => navigate(target)}
            type="button"
          >
            <Icon aria-hidden="true" size={21} />
            <span>{label}</span>
          </button>
        ))}
        <button
          aria-current={route === 'add-task' ? 'page' : undefined}
          className={
            route === 'add-task' ? 'mobile-nav-item active' : 'mobile-nav-item'
          }
          onClick={() => navigate('add-task')}
          type="button"
        >
          <Plus aria-hidden="true" size={21} />
          <span>Add</span>
        </button>
      </nav>
    </div>
  );
}
