import { AppShell } from '@/components/app-shell';
import { PwaInstallButton } from '@/components/pwa-install-button';
import { useRoute } from '@/hooks/use-route';
import { AddTaskPage } from '@/pages/add-task-page';
import { DashboardPage } from '@/pages/dashboard-page';
import { TasksPage } from '@/pages/tasks-page';
import { TaskDetailsPage } from '@/pages/task-details-page';
import { AuthPage } from '@/pages/auth-page';
import { PasswordPage } from '@/pages/password-page';
import { useAuth } from '@/hooks/use-auth';

export default function App() {
  const { navigate, route } = useRoute();
  const { isLoading, isPasswordRecovery, session } = useAuth();
  const taskId = route.startsWith('task/')
    ? decodeURIComponent(route.slice('task/'.length))
    : null;
  if (isLoading) return null;
  if (isPasswordRecovery) return <PasswordPage navigate={navigate} recovery />;
  if (!session) return <AuthPage />;

  return (
    <>
      <PwaInstallButton />
      <AppShell navigate={navigate} route={route}>
        {route === 'dashboard' ? <DashboardPage navigate={navigate} /> : null}
        {route === 'tasks' ? <TasksPage navigate={navigate} /> : null}
        {route === 'add-task' ? <AddTaskPage navigate={navigate} /> : null}
        {route === 'change-password' ? (
          <PasswordPage navigate={navigate} />
        ) : null}
        {taskId ? (
          <TaskDetailsPage navigate={navigate} taskId={taskId} />
        ) : null}
      </AppShell>
    </>
  );
}
