import SQLiteStorage from 'expo-sqlite/kv-store';

export const deviceStorage = SQLiteStorage;

export const localStorageKeys = {
  preferences: 'campusflow.preferences.v1',
  tasks: 'campusflow.tasks.v1',
} as const;
