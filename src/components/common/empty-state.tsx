import type { LucideIcon } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { colors } from '@/constants/theme';

interface EmptyStateProps {
  description: string;
  icon: LucideIcon;
  title: string;
}

export function EmptyState({
  description,
  icon: Icon,
  title,
}: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-6">
      <View className="mb-5 rounded-3xl bg-brand-100 p-5">
        <Icon color={colors.brand[700]} size={36} strokeWidth={1.8} />
      </View>
      <Text className="text-center font-bold text-2xl text-slate-900">
        {title}
      </Text>
      <Text className="mt-3 max-w-sm text-center text-base leading-6 text-slate-600">
        {description}
      </Text>
    </View>
  );
}
