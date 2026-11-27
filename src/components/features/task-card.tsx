import { CalendarDays, Check, Circle } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { colors } from '@/constants/theme';
import type {
  PlannerTask,
  PlannerTaskCategory,
  PlannerTaskPriority,
} from '@/types';

interface TaskCardProps {
  onToggle: (id: string) => void;
  task: PlannerTask;
}

const categoryStyles: Record<
  PlannerTaskCategory,
  { background: string; foreground: string }
> = {
  Academic: { background: colors.brand[100], foreground: colors.brand[800] },
  Personal: { background: colors.lavender, foreground: colors.lavenderText },
};

const priorityColors: Record<PlannerTaskPriority, string> = {
  High: colors.danger,
  Medium: colors.warning,
  Low: colors.brand[500],
};

export function TaskCard({ onToggle, task }: TaskCardProps) {
  const categoryStyle = categoryStyles[task.category];

  return (
    <View
      className={`mb-3 flex-row rounded-[22px] bg-white p-4 ${task.completed ? 'opacity-60' : ''}`}
      style={{
        shadowColor: '#183728',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.06,
        shadowRadius: 14,
        elevation: 2,
      }}
    >
      <Pressable
        accessibilityLabel={
          task.completed
            ? `Mark ${task.title} incomplete`
            : `Complete ${task.title}`
        }
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        className="mr-3 pt-1"
        hitSlop={10}
        onPress={() => onToggle(task.id)}
      >
        {task.completed ? (
          <View className="h-[23px] w-[23px] items-center justify-center rounded-full bg-brand-700">
            <Check color={colors.white} size={14} strokeWidth={3} />
          </View>
        ) : (
          <Circle color={colors.brand[300]} size={23} strokeWidth={1.8} />
        )}
      </Pressable>

      <View className="flex-1">
        <View className="mb-2 flex-row items-start justify-between gap-3">
          <Text
            className={`flex-1 font-bold text-[15px] leading-5 text-brand-900 ${task.completed ? 'line-through' : ''}`}
          >
            {task.title}
          </Text>
          <View
            style={{ backgroundColor: categoryStyle.background }}
            className="rounded-full px-2.5 py-1"
          >
            <Text
              style={{ color: categoryStyle.foreground }}
              className="font-semibold text-[10px]"
            >
              {task.category}
            </Text>
          </View>
        </View>

        {task.course ? (
          <Text className="mb-3 font-medium text-xs text-[#7b8980]">
            {task.course}
          </Text>
        ) : null}

        <View className="flex-row flex-wrap items-center gap-x-4 gap-y-2">
          <View className="flex-row items-center gap-1.5">
            <View
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: priorityColors[task.priority] }}
            />
            <Text className="font-medium text-[11px] text-[#7b8980]">
              {task.priority} priority
            </Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            <CalendarDays color={colors.muted} size={13} strokeWidth={2} />
            <Text className="font-semibold text-[11px] text-[#65736a]">
              {task.due}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
