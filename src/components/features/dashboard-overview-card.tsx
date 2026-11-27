import { ArrowUpRight, Sparkles } from 'lucide-react-native';
import { Text, View } from 'react-native';

interface DashboardOverviewCardProps {
  completedCount: number;
  progress: number;
  remaining: number;
  totalCount: number;
}

export function DashboardOverviewCard({
  completedCount,
  progress,
  remaining,
  totalCount,
}: DashboardOverviewCardProps) {
  return (
    <View
      className="overflow-hidden rounded-[26px] bg-brand-900 p-5"
      style={{
        shadowColor: '#173526',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.2,
        shadowRadius: 22,
        elevation: 6,
      }}
    >
      <View className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-brand-700 opacity-50" />
      <View className="absolute -bottom-14 right-16 h-28 w-28 rounded-full bg-[#d8ebdd] opacity-10" />
      <View className="mb-5 flex-row items-start justify-between">
        <View className="rounded-full bg-white/10 px-3 py-2">
          <View className="flex-row items-center gap-2">
            <Sparkles color="#d8ebdd" size={14} />
            <Text className="font-semibold text-[11px] uppercase tracking-wider text-[#d8ebdd]">
              Live overview
            </Text>
          </View>
        </View>
        <ArrowUpRight color="#d8ebdd" size={22} />
      </View>
      <Text className="max-w-[285px] font-extrabold text-[23px] leading-7 text-white">
        {remaining === 0
          ? 'Everything is clear. Enjoy the space.'
          : `${remaining} ${remaining === 1 ? 'task' : 'tasks'} between you and a clear week.`}
      </Text>
      <Text className="mt-2 font-medium text-xs leading-5 text-[#bcd0c2]">
        {completedCount} of {totalCount} planned tasks are already handled.
      </Text>
      <View className="mt-5 h-2 overflow-hidden rounded-full bg-white/15">
        <View
          className="h-full rounded-full bg-[#b7df91]"
          style={{ width: `${progress}%` }}
        />
      </View>
      <View className="mt-2 flex-row justify-between">
        <Text className="font-semibold text-[11px] text-[#bcd0c2]">
          Weekly progress
        </Text>
        <Text className="font-bold text-[11px] text-white">{progress}%</Text>
      </View>
    </View>
  );
}
