import { router, useLocalSearchParams } from 'expo-router';
import {
  BookOpen,
  CalendarDays,
  Check,
  Circle,
  Flag,
  Pencil,
  Trash2,
} from 'lucide-react-native';
import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  DeadlinePicker,
  formatDeadline,
} from '@/components/features/deadline-picker';
import { ChoicePill } from '@/components/ui/choice-pill';
import { colors } from '@/constants/theme';
import { useTasksStore } from '@/store/remote-tasks.store';
import type { PlannerTaskCategory, PlannerTaskPriority } from '@/types';

type DuePreset = 'Custom' | 'Friday' | 'Today, 17:00' | 'Tomorrow';

function presetDeadline(preset: Exclude<DuePreset, 'Custom'>) {
  const date = new Date();
  date.setHours(17, 0, 0, 0);
  if (preset === 'Tomorrow') date.setDate(date.getDate() + 1);
  if (preset === 'Friday')
    date.setDate(date.getDate() + ((5 - date.getDay() + 7) % 7 || 7));
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function TaskDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const task = useTasksStore((state) =>
    state.tasks.find((candidate) => candidate.id === id),
  );
  const isLoading = useTasksStore((state) => state.isLoading);
  const deleteTask = useTasksStore((state) => state.deleteTask);
  const toggleTask = useTasksStore((state) => state.toggleTask);
  const updateTask = useTasksStore((state) => state.updateTask);
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [title, setTitle] = useState(task?.title ?? '');
  const [course, setCourse] = useState(task?.course ?? '');
  const [category, setCategory] = useState<PlannerTaskCategory>(
    task?.category ?? 'Academic',
  );
  const [priority, setPriority] = useState<PlannerTaskPriority>(
    task?.priority ?? 'Medium',
  );
  const initialPreset: DuePreset = task?.dueAt
    ? 'Custom'
    : task?.due === 'Tomorrow' || task?.due === 'Friday'
      ? task.due
      : 'Today, 17:00';
  const [duePreset, setDuePreset] = useState<DuePreset>(initialPreset);
  const [customDue, setCustomDue] = useState(task?.dueAt ?? '');
  const [error, setError] = useState('');

  const startEditing = () => {
    if (!task) return;
    setTitle(task.title);
    setCourse(task.course ?? '');
    setCategory(task.category);
    setPriority(task.priority);
    setDuePreset(task.dueAt ? 'Custom' : 'Today, 17:00');
    setCustomDue(task.dueAt ?? '');
    setIsEditing(true);
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#edf3ee]">
        <Text className="font-bold text-brand-900">Loading task…</Text>
      </SafeAreaView>
    );
  }

  if (!task) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#edf3ee] px-6">
        <Text className="font-extrabold text-xl text-brand-900">
          This task is no longer here
        </Text>
        <Text className="mt-2 text-center font-medium text-sm text-[#68776e]">
          It may have been deleted on this device.
        </Text>
        <Pressable
          className="mt-6 rounded-2xl bg-brand-900 px-6 py-3.5"
          onPress={() => router.replace('/(tabs)/tasks')}
        >
          <Text className="font-bold text-sm text-white">Back to tasks</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const saveChanges = () => {
    if (title.trim().length < 2) {
      setError('Enter a clear task name.');
      return;
    }
    if (duePreset === 'Custom' && !customDue) {
      setError('Choose a custom deadline.');
      return;
    }
    updateTask(task.id, {
      category,
      course: course.trim() || undefined,
      due: duePreset === 'Custom' ? formatDeadline(customDue) : duePreset,
      dueAt: duePreset === 'Custom' ? customDue : presetDeadline(duePreset),
      priority,
      title: title.trim(),
    });
    setError('');
    setIsEditing(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#edf3ee]">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          automaticallyAdjustKeyboardInsets
          contentContainerClassName="px-5 pb-12 pt-3"
          contentContainerStyle={{
            alignSelf: 'center',
            maxWidth: 600,
            width: '100%',
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="mb-7 flex-row items-center justify-between">
            <Pressable hitSlop={8} onPress={() => router.back()}>
              <Text className="font-bold text-sm text-brand-700">
                Back to tasks
              </Text>
            </Pressable>
            {!isEditing ? (
              <Pressable
                className="flex-row items-center gap-2 rounded-2xl bg-white px-4 py-3"
                onPress={startEditing}
              >
                <Pencil color={colors.brand[800]} size={16} />
                <Text className="font-bold text-sm text-brand-900">Edit</Text>
              </Pressable>
            ) : (
              <Pressable onPress={() => setIsEditing(false)}>
                <Text className="font-bold text-sm text-[#68776e]">Cancel</Text>
              </Pressable>
            )}
          </View>

          {isEditing ? (
            <View>
              <Text className="font-extrabold text-[30px] leading-9 text-brand-900">
                Edit task
              </Text>
              <Text className="mb-7 mt-2 font-medium text-sm leading-6 text-[#68776e]">
                Make the next action and deadline unmistakable.
              </Text>

              <Text className="mb-2 font-bold text-xs uppercase tracking-wider text-brand-900">
                Task name
              </Text>
              <TextInput
                className="mb-5 min-h-16 rounded-[20px] bg-white px-4 font-semibold text-base text-brand-900"
                maxLength={120}
                onChangeText={(value) => {
                  setTitle(value);
                  setError('');
                }}
                value={title}
              />
              <Text className="mb-2 font-bold text-xs uppercase tracking-wider text-brand-900">
                Course or context
              </Text>
              <TextInput
                className="mb-7 min-h-14 rounded-[20px] bg-white px-4 font-medium text-sm text-brand-900"
                maxLength={80}
                onChangeText={setCourse}
                placeholder="Optional"
                placeholderTextColor="#9aa69f"
                value={course}
              />

              <Text className="mb-3 font-bold text-xs uppercase tracking-wider text-brand-900">
                Category
              </Text>
              <View className="mb-7 flex-row">
                {(['Academic', 'Personal'] as PlannerTaskCategory[]).map(
                  (value) => (
                    <ChoicePill
                      key={value}
                      onSelect={setCategory}
                      selected={category}
                      value={value}
                    />
                  ),
                )}
              </View>
              <Text className="mb-3 font-bold text-xs uppercase tracking-wider text-brand-900">
                Priority
              </Text>
              <View className="mb-7 flex-row flex-wrap gap-y-2">
                {(['High', 'Medium', 'Low'] as PlannerTaskPriority[]).map(
                  (value) => (
                    <ChoicePill
                      key={value}
                      onSelect={setPriority}
                      selected={priority}
                      value={value}
                    />
                  ),
                )}
              </View>
              <Text className="mb-3 font-bold text-xs uppercase tracking-wider text-brand-900">
                Deadline
              </Text>
              <ScrollView
                className="mb-5"
                horizontal
                showsHorizontalScrollIndicator={false}
              >
                {(
                  [
                    'Custom',
                    'Today, 17:00',
                    'Tomorrow',
                    'Friday',
                  ] as DuePreset[]
                ).map((value) => (
                  <ChoicePill
                    key={value}
                    onSelect={setDuePreset}
                    selected={duePreset}
                    value={value}
                  />
                ))}
              </ScrollView>
              {duePreset === 'Custom' ? (
                <View className="mb-7">
                  <DeadlinePicker onChange={setCustomDue} value={customDue} />
                </View>
              ) : null}
              {error ? (
                <Text className="mb-4 font-semibold text-sm text-[#b74e3f]">
                  {error}
                </Text>
              ) : null}
              <Pressable
                className="flex-row items-center justify-center gap-2 rounded-[20px] bg-brand-700 py-4"
                onPress={saveChanges}
              >
                <Check color={colors.white} size={19} strokeWidth={2.8} />
                <Text className="font-bold text-sm text-white">
                  Save changes
                </Text>
              </Pressable>
            </View>
          ) : (
            <View>
              <View className="rounded-[28px] bg-white p-5">
                <View className="self-start rounded-full bg-[#d8ebdd] px-3 py-1.5">
                  <Text className="font-bold text-xs text-brand-800">
                    {task.category}
                  </Text>
                </View>
                <Text
                  className={`mt-4 font-extrabold text-[28px] leading-9 text-brand-900 ${task.completed ? 'line-through opacity-60' : ''}`}
                >
                  {task.title}
                </Text>
                {task.course ? (
                  <Text className="mt-2 font-medium text-sm text-[#68776e]">
                    {task.course}
                  </Text>
                ) : null}

                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: task.completed }}
                  className={`mt-6 flex-row items-center justify-center gap-2 rounded-[18px] border py-4 ${task.completed ? 'border-brand-700 bg-brand-700' : 'border-[#bfd0c3]'}`}
                  onPress={() => toggleTask(task.id)}
                >
                  {task.completed ? (
                    <Check color={colors.white} size={19} strokeWidth={3} />
                  ) : (
                    <Circle color={colors.brand[700]} size={20} />
                  )}
                  <Text
                    className={`font-bold text-sm ${task.completed ? 'text-white' : 'text-brand-800'}`}
                  >
                    {task.completed ? 'Completed' : 'Mark complete'}
                  </Text>
                </Pressable>

                <View className="mt-7 gap-3">
                  <DetailFact
                    icon={<CalendarDays color={colors.brand[700]} size={19} />}
                    label="Deadline"
                    value={task.due}
                  />
                  <DetailFact
                    icon={<Flag color={colors.brand[700]} size={19} />}
                    label="Priority"
                    value={`${task.priority} priority`}
                  />
                  <DetailFact
                    icon={<BookOpen color={colors.brand[700]} size={19} />}
                    label="Context"
                    value={task.course || 'No context added'}
                  />
                </View>
              </View>

              {isConfirmingDelete ? (
                <View className="mt-4 rounded-[22px] border border-[#e7c7c1] bg-[#fff7f5] p-4">
                  <Text className="font-extrabold text-base text-[#8f3f34]">
                    Delete this task?
                  </Text>
                  <Text className="mt-1 font-medium text-sm text-[#855e57]">
                    This cannot be undone.
                  </Text>
                  <View className="mt-4 flex-row gap-3">
                    <Pressable
                      className="flex-1 items-center rounded-2xl bg-[#a94739] py-3.5"
                      onPress={() => {
                        deleteTask(task.id);
                        router.replace('/(tabs)/tasks');
                      }}
                    >
                      <Text className="font-bold text-sm text-white">
                        Yes, delete
                      </Text>
                    </Pressable>
                    <Pressable
                      className="flex-1 items-center rounded-2xl bg-white py-3.5"
                      onPress={() => setIsConfirmingDelete(false)}
                    >
                      <Text className="font-bold text-sm text-brand-900">
                        Keep task
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <Pressable
                  className="mt-5 flex-row items-center justify-center gap-2 py-4"
                  onPress={() => setIsConfirmingDelete(true)}
                >
                  <Trash2 color="#a94739" size={18} />
                  <Text className="font-bold text-sm text-[#a94739]">
                    Delete task
                  </Text>
                </Pressable>
              )}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function DetailFact({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <View className="flex-row items-center rounded-[18px] bg-[#f3f7f3] p-4">
      <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl bg-white">
        {icon}
      </View>
      <View className="flex-1">
        <Text className="font-semibold text-xs uppercase tracking-wider text-[#7b8980]">
          {label}
        </Text>
        <Text className="mt-1 font-bold text-sm text-brand-900">{value}</Text>
      </View>
    </View>
  );
}
