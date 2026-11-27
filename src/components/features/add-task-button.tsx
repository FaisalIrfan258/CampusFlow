import { Link } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { Pressable, Text } from 'react-native';

import { colors } from '@/constants/theme';

interface AddTaskButtonProps {
  className?: string;
}

export function AddTaskButton({ className = '' }: AddTaskButtonProps) {
  return (
    <Link href="/add-task" asChild>
      <Pressable
        accessibilityRole="button"
        className={`flex-row items-center justify-center gap-2 rounded-[20px] bg-brand-700 py-4 active:bg-brand-800 ${className}`}
      >
        <Plus color={colors.white} size={18} strokeWidth={2.5} />
        <Text className="font-bold text-sm text-white">Add a task</Text>
      </Pressable>
    </Link>
  );
}
