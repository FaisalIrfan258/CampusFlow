import { Link, router } from 'expo-router';
import { KeyRound, LogOut, Plus, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { AddTaskButton } from '@/components/features/add-task-button';
import { TaskCard } from '@/components/features/task-card';
import { TaskProgressCard } from '@/components/features/task-progress-card';
import { Screen } from '@/components/ui/screen';
import { colors } from '@/constants/theme';
import { useTasksStore } from '@/store/remote-tasks.store';
import { useAuth } from '@/hooks/use-auth';
import type { PlannerTaskCategory } from '@/types';

type Filter = 'All' | PlannerTaskCategory;
const filters: Filter[] = ['All', 'Academic', 'Personal'];

export default function TasksScreen() {
  const tasks = useTasksStore((state) => state.tasks);
  const { signOut } = useAuth();
  const toggleTask = useTasksStore((state) => state.toggleTask);
  const [activeFilter, setActiveFilter] = useState<Filter>('All');
  const [query, setQuery] = useState('');
  const completedCount = tasks.filter((task) => task.completed).length;
  const progress =
    tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);

  const visibleTasks = useMemo(
    () =>
      tasks
        .filter((task) => {
          const matchesFilter =
            activeFilter === 'All' || task.category === activeFilter;
          const search = query.trim().toLowerCase();
          const matchesQuery =
            task.title.toLowerCase().includes(search) ||
            task.course?.toLowerCase().includes(search);
          return matchesFilter && matchesQuery;
        })
        .sort((a, b) => Number(a.completed) - Number(b.completed)),
    [activeFilter, query, tasks],
  );

  return (
    <Screen>
      <View className="mb-6 flex-row items-end justify-between">
        <View>
          <Text className="font-semibold text-xs uppercase tracking-[2px] text-brand-700">
            Your workspace
          </Text>
          <Text className="mt-2 font-extrabold text-[32px] leading-9 text-brand-900">
            Tasks
          </Text>
        </View>
        <View className="flex-row gap-2">
          <Pressable
            accessibilityLabel="Change password"
            className="h-12 w-12 items-center justify-center rounded-[18px] bg-white"
            onPress={() => router.push('/change-password')}
          >
            <KeyRound color={colors.brand[800]} size={20} />
          </Pressable>
          <Pressable
            accessibilityLabel="Sign out"
            className="h-12 w-12 items-center justify-center rounded-[18px] bg-white"
            onPress={() => void signOut()}
          >
            <LogOut color={colors.brand[800]} size={20} />
          </Pressable>
          <Link href="/add-task" asChild>
            <Pressable className="h-12 w-12 items-center justify-center rounded-[18px] bg-brand-900 active:opacity-80">
              <Plus color={colors.white} size={22} strokeWidth={2.5} />
            </Pressable>
          </Link>
        </View>
      </View>

      <View className="mb-4 flex-row items-center rounded-[20px] bg-white px-4 py-1">
        <Search color={colors.muted} size={19} strokeWidth={2} />
        <TextInput
          accessibilityLabel="Search tasks"
          className="min-h-12 flex-1 px-3 font-medium text-sm text-brand-900"
          onChangeText={setQuery}
          placeholder="Search task or course"
          placeholderTextColor="#93a098"
          value={query}
        />
      </View>

      <View className="mb-6 flex-row gap-2">
        {filters.map((filter) => {
          const isActive = filter === activeFilter;
          return (
            <Pressable
              key={filter}
              className={`flex-1 items-center rounded-full border py-2.5 ${isActive ? 'border-brand-900 bg-brand-900' : 'border-[#d6e2d9]'}`}
              onPress={() => setActiveFilter(filter)}
            >
              <Text
                className={`font-semibold text-xs ${isActive ? 'text-white' : 'text-[#68776e]'}`}
              >
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <TaskProgressCard
        completedCount={completedCount}
        progress={progress}
        totalCount={tasks.length}
      />

      {(['Today', 'Up next'] as const).map((group) => {
        const groupTasks = visibleTasks.filter((task) => task.group === group);
        if (groupTasks.length === 0) return null;
        return (
          <View key={group} className="mb-5">
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="font-extrabold text-lg text-brand-900">
                {group}
              </Text>
              <Text className="font-semibold text-xs text-[#7b8980]">
                {groupTasks.length} tasks
              </Text>
            </View>
            {groupTasks.map((task) => (
              <TaskCard
                key={task.id}
                onOpen={(id) =>
                  router.push({ pathname: '/task/[id]', params: { id } })
                }
                onToggle={toggleTask}
                task={task}
              />
            ))}
          </View>
        );
      })}

      {visibleTasks.length === 0 ? (
        <View className="items-center rounded-[24px] border border-dashed border-[#bfd0c3] px-6 py-10">
          <Text className="font-bold text-base text-brand-900">
            Nothing matches that view
          </Text>
          <Text className="mt-2 text-center font-medium text-xs leading-5 text-[#7b8980]">
            Try another category or a shorter search.
          </Text>
        </View>
      ) : null}

      <AddTaskButton className="mt-2" />
    </Screen>
  );
}
