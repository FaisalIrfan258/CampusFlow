import { Check } from 'lucide-react';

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
    <button
      aria-pressed={isSelected}
      className={isSelected ? 'choice-pill selected' : 'choice-pill'}
      onClick={() => onSelect(value)}
      type="button"
    >
      {isSelected ? (
        <Check aria-hidden="true" size={14} strokeWidth={3} />
      ) : null}
      {value}
    </button>
  );
}
