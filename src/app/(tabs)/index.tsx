import { Link, router } from 'expo-router';
import { CalendarDays, Check } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { AddTaskButton } from '@/components/features/add-task-button';
import { DashboardOverviewCard } from '@/components/features/dashboard-overview-card';
import { TaskCard } from '@/components/features/task-card';
import { Screen } from '@/components/ui/screen';
import { colors } from '@/constants/theme';
import { useTasksStore } from '@/store/remote-tasks.store';
import { useAuth } from '@/hooks/use-auth';

export default function DashboardScreen() {
  const { session } = useAuth();
  const firstName =
    typeof session?.user.user_metadata.full_name === 'string'
      ? session.user.user_metadata.full_name.trim().split(/\s+/)[0]
      : 'Student';
  const tasks = useTasksStore((state) => state.tasks);
  const toggleTask = useTasksStore((state) => state.toggleTask);
  const completedCount = tasks.filter((task) => task.completed).length;
  const openTasks = tasks.filter((task) => !task.completed);
  const todayTasks = openTasks
    .filter((task) => task.group === 'Today')
    .slice(0, 2);
  const progress =
    tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);
  const remaining = tasks.length - completedCount;
  const summary = [
    {
      label: 'Still to do',
      value: String(openTasks.length).padStart(2, '0'),
      icon: CalendarDays,
      tint: '#d8ebdd',
    },
    {
      label: 'Finished',
      value: String(completedCount).padStart(2, '0'),
      icon: Check,
      tint: '#e8e2f4',
    },
  ];
  const dateLabel = new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    weekday: 'long',
  })
    .format(new Date())
    .toUpperCase();

  return (
    <Screen>
      <View className="mb-7 flex-row items-center justify-between">
        <View>
          <Text className="font-semibold text-xs uppercase tracking-[2px] text-brand-700">
            {dateLabel}
          </Text>
          <Text className="mt-2 font-extrabold text-[32px] leading-9 text-brand-900">
            Hey, {firstName}.
          </Text>
        </View>
        <View className="h-12 w-12 items-center justify-center rounded-[18px] bg-brand-900">
          <Text className="font-bold text-sm text-white">
            {firstName.slice(0, 2).toUpperCase()}
          </Text>
        </View>
      </View>

      <DashboardOverviewCard
        completedCount={completedCount}
        progress={progress}
        remaining={remaining}
        totalCount={tasks.length}
      />

      <View className="mt-5 flex-row gap-3">
        {summary.map(({ icon: Icon, label, tint, value }) => (
          <View key={label} className="flex-1 rounded-[24px] bg-white p-4">
            <View
              className="mb-5 h-9 w-9 items-center justify-center rounded-xl"
              style={{ backgroundColor: tint }}
            >
              <Icon color={colors.brand[800]} size={18} strokeWidth={2.2} />
            </View>
            <Text className="font-extrabold text-2xl text-brand-900">
              {value}
            </Text>
            <Text className="mt-1 font-medium text-xs text-[#758279]">
              {label}
            </Text>
          </View>
        ))}
      </View>

      <View className="mb-4 mt-9 flex-row items-end justify-between">
        <View>
          <Text className="font-extrabold text-xl text-brand-900">
            Today’s focus
          </Text>
          <Text className="mt-1 font-medium text-xs text-[#7b8980]">
            Tap the circle when something is done.
          </Text>
        </View>
        <Link href="/(tabs)/tasks" asChild>
          <Pressable className="py-1">
            <Text className="font-bold text-xs text-brand-700">See all</Text>
          </Pressable>
        </Link>
      </View>

      {todayTasks.length > 0 ? (
        todayTasks.map((task) => (
          <TaskCard
            key={task.id}
            onOpen={(id) =>
              router.push({ pathname: '/task/[id]', params: { id } })
            }
            onToggle={toggleTask}
            task={task}
          />
        ))
      ) : (
        <View className="mb-3 items-center rounded-[22px] border border-dashed border-[#bfd0c3] bg-white/40 px-5 py-8">
          <Text className="font-bold text-sm text-brand-900">
            Today is clear
          </Text>
          <Text className="mt-1 font-medium text-xs text-[#7b8980]">
            Add something only if it genuinely matters.
          </Text>
        </View>
      )}

      <AddTaskButton className="mt-3" />
    </Screen>
  );
}
