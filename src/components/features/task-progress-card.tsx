import { Text, View } from 'react-native';

interface TaskProgressCardProps {
  completedCount: number;
  progress: number;
  totalCount: number;
}

export function TaskProgressCard({
  completedCount,
  progress,
  totalCount,
}: TaskProgressCardProps) {
  return (
    <View className="mb-8 rounded-[24px] bg-[#d8ebdd] p-5">
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="font-bold text-sm text-brand-900">
            A steady week
          </Text>
          <Text className="mt-1 font-medium text-xs text-[#617468]">
            {completedCount} of {totalCount} tasks completed
          </Text>
        </View>
        <Text className="font-extrabold text-2xl text-brand-800">
          {progress}%
        </Text>
      </View>
      <View className="mt-4 h-2 overflow-hidden rounded-full bg-white/70">
        <View
          className="h-full rounded-full bg-brand-700"
          style={{ width: `${progress}%` }}
        />
      </View>
    </View>
  );
}
