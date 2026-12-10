import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { ArrowLeft, Plus } from 'lucide-react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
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
import { z } from 'zod';

import {
  DeadlinePicker,
  formatDeadline,
} from '@/components/features/deadline-picker';
import { ChoicePill } from '@/components/ui/choice-pill';
import { colors } from '@/constants/theme';
import { useTasksStore } from '@/store/remote-tasks.store';
import type { PlannerTaskCategory, PlannerTaskPriority } from '@/types';

const taskSchema = z
  .object({
    category: z.enum(['Academic', 'Personal']),
    course: z.string().max(80, 'Keep this under 80 characters'),
    customDue: z.string(),
    duePreset: z.enum(['Today, 17:00', 'Tomorrow', 'Friday', 'Custom']),
    priority: z.enum(['High', 'Medium', 'Low']),
    title: z
      .string()
      .trim()
      .min(2, 'Enter a clear task name')
      .max(120, 'Keep this under 120 characters'),
  })
  .superRefine((values, context) => {
    if (values.duePreset === 'Custom' && values.customDue.trim().length < 3) {
      context.addIssue({
        code: 'custom',
        message: 'Enter a date and time for this deadline',
        path: ['customDue'],
      });
    }
  });

type TaskFormValues = z.infer<typeof taskSchema>;

function presetDeadline(
  preset: Exclude<TaskFormValues['duePreset'], 'Custom'>,
) {
  const date = new Date();
  date.setHours(17, 0, 0, 0);
  if (preset === 'Tomorrow') date.setDate(date.getDate() + 1);
  if (preset === 'Friday')
    date.setDate(date.getDate() + ((5 - date.getDay() + 7) % 7 || 7));
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function AddTaskScreen() {
  const addTask = useTasksStore((state) => state.addTask);
  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      course: '',
      category: 'Academic',
      priority: 'Medium',
      customDue: '',
      duePreset: 'Today, 17:00',
    },
  });

  const duePreset = useWatch({ control, name: 'duePreset' });

  const submitTask = ({ customDue, duePreset, ...values }: TaskFormValues) => {
    addTask({
      ...values,
      course: values.course.trim() || undefined,
      due: duePreset === 'Custom' ? formatDeadline(customDue) : duePreset,
      dueAt: duePreset === 'Custom' ? customDue : presetDeadline(duePreset),
      title: values.title.trim(),
    });
    router.replace('/(tabs)/tasks');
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
          <View className="mb-8 flex-row items-center justify-between">
            <Pressable
              accessibilityLabel="Go back"
              className="h-11 w-11 items-center justify-center rounded-2xl bg-white"
              hitSlop={8}
              onPress={() => router.back()}
            >
              <ArrowLeft color={colors.brand[900]} size={21} />
            </Pressable>
            <Text className="font-bold text-sm text-brand-900">New task</Text>
            <View className="h-11 w-11" />
          </View>

          <Text className="font-extrabold text-[32px] leading-10 text-brand-900">
            What needs your attention?
          </Text>
          <Text className="mb-8 mt-3 font-medium text-sm leading-6 text-[#708077]">
            Keep it specific enough that finishing feels obvious.
          </Text>

          <View className="mb-5">
            <Text className="mb-2 font-bold text-xs uppercase tracking-wider text-brand-900">
              Task name
            </Text>
            <Controller
              control={control}
              name="title"
              render={({ field: { onBlur, onChange, value } }) => (
                <TextInput
                  autoFocus
                  className="min-h-16 rounded-[20px] bg-white px-4 font-semibold text-base text-brand-900"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  placeholder="e.g. Finish research summary"
                  placeholderTextColor="#9aa69f"
                  returnKeyType="next"
                  value={value}
                />
              )}
            />
            {errors.title ? (
              <Text className="mt-2 font-medium text-xs text-[#c45645]">
                {errors.title.message}
              </Text>
            ) : null}
          </View>

          <View className="mb-7">
            <Text className="mb-2 font-bold text-xs uppercase tracking-wider text-brand-900">
              Course or context
            </Text>
            <Controller
              control={control}
              name="course"
              render={({ field: { onBlur, onChange, value } }) => (
                <TextInput
                  className="min-h-14 rounded-[20px] bg-white px-4 font-medium text-sm text-brand-900"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  placeholder="Optional"
                  placeholderTextColor="#9aa69f"
                  value={value}
                />
              )}
            />
            {errors.course ? (
              <Text className="mt-2 font-medium text-xs text-[#c45645]">
                {errors.course.message}
              </Text>
            ) : null}
          </View>

          <Controller
            control={control}
            name="category"
            render={({ field: { onChange, value } }) => (
              <View className="mb-7">
                <Text className="mb-3 font-bold text-xs uppercase tracking-wider text-brand-900">
                  Category
                </Text>
                <View className="flex-row">
                  {(['Academic', 'Personal'] as PlannerTaskCategory[]).map(
                    (option) => (
                      <ChoicePill
                        key={option}
                        onSelect={onChange}
                        selected={value}
                        value={option}
                      />
                    ),
                  )}
                </View>
              </View>
            )}
          />

          <Controller
            control={control}
            name="priority"
            render={({ field: { onChange, value } }) => (
              <View className="mb-7">
                <Text className="mb-3 font-bold text-xs uppercase tracking-wider text-brand-900">
                  Priority
                </Text>
                <View className="flex-row flex-wrap gap-y-2">
                  {(['High', 'Medium', 'Low'] as PlannerTaskPriority[]).map(
                    (option) => (
                      <ChoicePill
                        key={option}
                        onSelect={onChange}
                        selected={value}
                        value={option}
                      />
                    ),
                  )}
                </View>
              </View>
            )}
          />

          <Controller
            control={control}
            name="duePreset"
            render={({ field: { onChange, value } }) => (
              <View className="mb-9">
                <Text className="mb-3 font-bold text-xs uppercase tracking-wider text-brand-900">
                  Due
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {(
                    ['Custom', 'Today, 17:00', 'Tomorrow', 'Friday'] as const
                  ).map((option) => (
                    <ChoicePill
                      key={option}
                      onSelect={onChange}
                      selected={value}
                      value={option}
                    />
                  ))}
                </ScrollView>
              </View>
            )}
          />

          {duePreset === 'Custom' ? (
            <View className="-mt-4 mb-9">
              <Text className="mb-2 font-bold text-xs uppercase tracking-wider text-brand-900">
                Custom deadline
              </Text>
              <Controller
                control={control}
                name="customDue"
                render={({ field: { onChange, value } }) => (
                  <DeadlinePicker onChange={onChange} value={value} />
                )}
              />
              {errors.customDue ? (
                <Text className="mt-2 font-medium text-xs text-[#c45645]">
                  {errors.customDue.message}
                </Text>
              ) : null}
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            className="flex-row items-center justify-center gap-2 rounded-[20px] bg-brand-700 py-4 active:bg-brand-800"
            disabled={isSubmitting}
            onPress={() => void handleSubmit(submitTask)()}
          >
            <Plus color={colors.white} size={18} strokeWidth={2.8} />
            <Text className="font-bold text-sm text-white">Create task</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
