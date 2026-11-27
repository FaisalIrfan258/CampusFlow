import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { deviceStorage, localStorageKeys } from '@/lib/local-storage';

interface PreferencesState {
  hasSeenWelcome: boolean;
  setHasSeenWelcome: (value: boolean) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      hasSeenWelcome: false,
      setHasSeenWelcome: (hasSeenWelcome) => set({ hasSeenWelcome }),
    }),
    {
      name: localStorageKeys.preferences,
      partialize: ({ hasSeenWelcome }) => ({ hasSeenWelcome }),
      storage: createJSONStorage(() => deviceStorage),
      version: 1,
    },
  ),
);
