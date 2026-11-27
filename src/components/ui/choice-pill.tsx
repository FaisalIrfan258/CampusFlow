import { Check } from 'lucide-react-native';
import { Pressable, Text } from 'react-native';

import { colors } from '@/constants/theme';

interface ChoicePillProps<T extends string> {
  onSelect: (value: T) => void;
  selected: T;
  value: T;
}

export function ChoicePill<T extends string>({
  onSelect,
  selected,
  value,
}: ChoicePillProps<T>) {
  const isSelected = selected === value;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      className={`mr-2 flex-row items-center gap-1.5 rounded-full border px-4 py-3 ${
        isSelected
          ? 'border-brand-900 bg-brand-900'
          : 'border-[#d3dfd6] bg-white'
      }`}
      onPress={() => onSelect(value)}
    >
      {isSelected ? (
        <Check color={colors.white} size={13} strokeWidth={3} />
      ) : null}
      <Text
        className={`font-semibold text-xs ${isSelected ? 'text-white' : 'text-[#617168]'}`}
      >
        {value}
      </Text>
    </Pressable>
  );
}
