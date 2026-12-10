import { useEffect, useState } from 'react';

export type AppRoute =
  'dashboard' | 'tasks' | 'add-task' | 'change-password' | `task/${string}`;

function routeFromHash(): AppRoute {
  const route = window.location.hash.replace('#/', '');
  if (route === 'tasks' || route === 'add-task' || route === 'change-password')
    return route;
  if (route.startsWith('task/') && route.length > 5) {
    return route as `task/${string}`;
  }
  return 'dashboard';
}

export function useRoute() {
  const [route, setRoute] = useState<AppRoute>(routeFromHash);

  useEffect(() => {
    const onHashChange = () => setRoute(routeFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextRoute: AppRoute) => {
    window.location.hash = `/${nextRoute}`;
  };

  return { navigate, route };
}
