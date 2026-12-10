import { LockKeyhole } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { colors } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

interface PasswordUpdateFormProps {
  description: string;
  onSuccess: () => void;
  submitLabel: string;
  title: string;
}

export function PasswordUpdateForm({
  description,
  onSuccess,
  submitLabel,
  title,
}: PasswordUpdateFormProps) {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setMessage('');
    if (password.length < 8) {
      setMessage('Use at least 8 characters.');
      return;
    }
    if (password !== confirmation) {
      setMessage('The passwords do not match.');
      return;
    }
    if (!supabase) {
      setMessage('Supabase is not configured.');
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    onSuccess();
  };

  return (
    <View className="w-full max-w-[480px] self-center rounded-[30px] bg-white p-6">
      <View className="mb-6 h-12 w-12 items-center justify-center rounded-[17px] bg-brand-900">
        <LockKeyhole color={colors.white} size={21} />
      </View>
      <Text className="font-extrabold text-[30px] leading-9 text-brand-900">
        {title}
      </Text>
      <Text className="mb-7 mt-2 font-medium text-sm leading-6 text-[#68776e]">
        {description}
      </Text>
      <TextInput
        autoComplete="new-password"
        className="mb-4 min-h-14 rounded-[18px] bg-[#f3f7f3] px-4 font-medium text-base text-brand-900"
        onChangeText={setPassword}
        placeholder="New password"
        secureTextEntry
        value={password}
      />
      <TextInput
        autoComplete="new-password"
        className="mb-4 min-h-14 rounded-[18px] bg-[#f3f7f3] px-4 font-medium text-base text-brand-900"
        onChangeText={setConfirmation}
        placeholder="Confirm new password"
        secureTextEntry
        value={confirmation}
      />
      {message ? (
        <Text className="mb-4 rounded-2xl bg-[#fff7f5] p-3 font-semibold text-sm text-[#8f3f34]">
          {message}
        </Text>
      ) : null}
      <Pressable
        className="min-h-14 items-center justify-center rounded-[18px] bg-brand-700"
        disabled={busy}
        onPress={() => void submit()}
      >
        <Text className="font-bold text-base text-white">
          {busy ? 'Updating…' : submitLabel}
        </Text>
      </Pressable>
    </View>
  );
}
