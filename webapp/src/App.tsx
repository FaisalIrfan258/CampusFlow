import { useState } from 'react';

import { AppShell } from '@/components/app-shell';
import { PwaInstallButton } from '@/components/pwa-install-button';
import { useRoute } from '@/hooks/use-route';
import { AddTaskPage } from '@/pages/add-task-page';
import { DashboardPage } from '@/pages/dashboard-page';
import { TasksPage } from '@/pages/tasks-page';
import { WelcomePage } from '@/pages/welcome-page';

const welcomeKey = 'campusflow.web.welcome.v1';

export default function App() {
  const { navigate, route } = useRoute();
  const [hasEntered, setHasEntered] = useState(
    () => localStorage.getItem(welcomeKey) === 'true',
  );

  if (!hasEntered) {
    return (
      <>
        <PwaInstallButton />
        <WelcomePage
          onEnter={() => {
            localStorage.setItem(welcomeKey, 'true');
            setHasEntered(true);
            navigate('dashboard');
          }}
        />
      </>
    );
  }

  return (
    <>
      <PwaInstallButton />
      <AppShell navigate={navigate} route={route}>
        {route === 'dashboard' ? <DashboardPage navigate={navigate} /> : null}
        {route === 'tasks' ? <TasksPage navigate={navigate} /> : null}
        {route === 'add-task' ? <AddTaskPage navigate={navigate} /> : null}
      </AppShell>
    </>
  );
}
