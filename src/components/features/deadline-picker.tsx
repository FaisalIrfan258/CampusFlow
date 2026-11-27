import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Minus,
  Plus,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';

interface DeadlinePickerProps {
  onChange: (value: string) => void;
  value: string;
}

const weekDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function pad(value: number) {
  return String(value).padStart(2, '0');
}

function toValue(date: Date, hour: number, minute: number) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(hour)}:${pad(minute)}`;
}

function fromValue(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (match) {
    return {
      date: new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
      hour: Number(match[4]),
      minute: Number(match[5]),
    };
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  return { date: tomorrow, hour: 17, minute: 0 };
}

export function formatDeadline(value: string) {
  const parsed = fromValue(value);
  const date = parsed.date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
  });
  return `${date} · ${pad(parsed.hour)}:${pad(parsed.minute)}`;
}

export function DeadlinePicker({ onChange, value }: DeadlinePickerProps) {
  const initial = fromValue(value);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(initial.date);
  const [hour, setHour] = useState(initial.hour);
  const [minute, setMinute] = useState(initial.minute);
  const [visibleMonth, setVisibleMonth] = useState(
    new Date(initial.date.getFullYear(), initial.date.getMonth(), 1),
  );

  const calendarDays = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstWeekDay = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (number | null)[] = Array.from(
      { length: firstWeekDay },
      () => null,
    );
    for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [visibleMonth]);

  const openPicker = () => {
    const next = fromValue(value);
    setSelectedDate(next.date);
    setVisibleMonth(new Date(next.date.getFullYear(), next.date.getMonth(), 1));
    setHour(next.hour);
    setMinute(next.minute);
    setIsOpen(true);
  };

  const moveMonth = (offset: number) => {
    setVisibleMonth(
      (current) =>
        new Date(current.getFullYear(), current.getMonth() + offset, 1),
    );
  };

  const confirm = () => {
    onChange(toValue(selectedDate, hour, minute));
    setIsOpen(false);
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <>
      <Pressable
        accessibilityLabel="Choose a custom deadline"
        accessibilityRole="button"
        className="min-h-14 flex-row items-center rounded-[20px] bg-white px-4 active:opacity-80"
        onPress={openPicker}
      >
        <View className="mr-3 h-9 w-9 items-center justify-center rounded-xl bg-brand-100">
          <CalendarDays color={colors.brand[700]} size={18} strokeWidth={2.2} />
        </View>
        <View className="flex-1">
          <Text className="font-semibold text-[10px] uppercase tracking-wider text-[#7b8980]">
            Date and time
          </Text>
          <Text className="mt-0.5 font-bold text-sm text-brand-900">
            {value ? formatDeadline(value) : 'Choose a deadline'}
          </Text>
        </View>
        <ChevronRight color={colors.muted} size={18} />
      </Pressable>

      <Modal
        animationType="slide"
        onRequestClose={() => setIsOpen(false)}
        transparent
        visible={isOpen}
      >
        <View className="flex-1 justify-end bg-black/30">
          <Pressable
            accessibilityLabel="Close deadline picker"
            className="absolute inset-0"
            onPress={() => setIsOpen(false)}
          />
          <SafeAreaView
            className="w-full self-center rounded-t-[32px] bg-[#edf3ee] px-5 pb-3 pt-5"
            edges={['bottom']}
            style={{ maxWidth: 540 }}
          >
            <View className="mb-5 flex-row items-center justify-between">
              <View>
                <Text className="font-extrabold text-xl text-brand-900">
                  Set deadline
                </Text>
                <Text className="mt-1 font-medium text-xs text-[#748279]">
                  Pick the moment you want this finished.
                </Text>
              </View>
              <Pressable
                accessibilityLabel="Confirm deadline"
                className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-700"
                onPress={confirm}
              >
                <Check color={colors.white} size={20} strokeWidth={3} />
              </Pressable>
            </View>

            <View className="rounded-[24px] bg-white p-4">
              <View className="mb-4 flex-row items-center justify-between">
                <Pressable
                  accessibilityLabel="Previous month"
                  className="h-10 w-10 items-center justify-center rounded-xl bg-brand-50"
                  hitSlop={6}
                  onPress={() => moveMonth(-1)}
                >
                  <ChevronLeft color={colors.brand[900]} size={19} />
                </Pressable>
                <Text className="font-extrabold text-sm text-brand-900">
                  {visibleMonth.toLocaleDateString(undefined, {
                    month: 'long',
                    year: 'numeric',
                  })}
                </Text>
                <Pressable
                  accessibilityLabel="Next month"
                  className="h-10 w-10 items-center justify-center rounded-xl bg-brand-50"
                  hitSlop={6}
                  onPress={() => moveMonth(1)}
                >
                  <ChevronRight color={colors.brand[900]} size={19} />
                </Pressable>
              </View>

              <View className="flex-row">
                {weekDays.map((day, index) => (
                  <View key={`${day}-${index}`} className="w-[14.285%] py-1">
                    <Text className="text-center font-bold text-[10px] text-[#89958d]">
                      {day}
                    </Text>
                  </View>
                ))}
              </View>
              <View className="flex-row flex-wrap">
                {calendarDays.map((day, index) => {
                  if (day === null) {
                    return (
                      <View
                        key={`empty-${index}`}
                        className="h-10 w-[14.285%]"
                      />
                    );
                  }
                  const date = new Date(
                    visibleMonth.getFullYear(),
                    visibleMonth.getMonth(),
                    day,
                  );
                  const isPast = date < today;
                  const isSelected =
                    date.getFullYear() === selectedDate.getFullYear() &&
                    date.getMonth() === selectedDate.getMonth() &&
                    date.getDate() === selectedDate.getDate();
                  return (
                    <View
                      key={day}
                      className="h-10 w-[14.285%] items-center justify-center"
                    >
                      <Pressable
                        accessibilityLabel={date.toDateString()}
                        accessibilityRole="button"
                        className={`h-9 w-9 items-center justify-center rounded-full ${
                          isSelected ? 'bg-brand-900' : ''
                        }`}
                        disabled={isPast}
                        onPress={() => setSelectedDate(date)}
                      >
                        <Text
                          className={`font-bold text-xs ${
                            isSelected
                              ? 'text-white'
                              : isPast
                                ? 'text-[#c6cec8]'
                                : 'text-brand-900'
                          }`}
                        >
                          {day}
                        </Text>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>

            <View className="mt-3 flex-row items-center rounded-[22px] bg-brand-900 px-4 py-3">
              <View className="mr-3 h-10 w-10 items-center justify-center rounded-2xl bg-white/10">
                <Clock3 color="#b7df91" size={19} />
              </View>
              <Text className="flex-1 font-bold text-sm text-white">Time</Text>
              <TimeStepper
                label="Hour"
                onDecrease={() => setHour((current) => (current + 23) % 24)}
                onIncrease={() => setHour((current) => (current + 1) % 24)}
                value={pad(hour)}
              />
              <Text className="mx-1 font-extrabold text-lg text-white">:</Text>
              <TimeStepper
                label="Minute"
                onDecrease={() => setMinute((current) => (current + 45) % 60)}
                onIncrease={() => setMinute((current) => (current + 15) % 60)}
                value={pad(minute)}
              />
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}

interface TimeStepperProps {
  label: string;
  onDecrease: () => void;
  onIncrease: () => void;
  value: string;
}

function TimeStepper({
  label,
  onDecrease,
  onIncrease,
  value,
}: TimeStepperProps) {
  return (
    <View className="flex-row items-center rounded-xl bg-white/10">
      <Pressable
        accessibilityLabel={`Decrease ${label}`}
        className="h-9 w-8 items-center justify-center"
        hitSlop={4}
        onPress={onDecrease}
      >
        <Minus color="#bcd0c2" size={13} strokeWidth={2.5} />
      </Pressable>
      <Text className="min-w-6 text-center font-extrabold text-sm text-white">
        {value}
      </Text>
      <Pressable
        accessibilityLabel={`Increase ${label}`}
        className="h-9 w-8 items-center justify-center"
        hitSlop={4}
        onPress={onIncrease}
      >
        <Plus color="#bcd0c2" size={13} strokeWidth={2.5} />
      </Pressable>
    </View>
  );
}
