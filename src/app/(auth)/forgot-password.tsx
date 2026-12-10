import * as Linking from 'expo-linking';
import { Link } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async () => {
    if (!supabase || !email.includes('@')) {
      setMessage('Enter a valid email address.');
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: Linking.createURL('/reset-password'),
    });
    setBusy(false);
    setMessage(
      error
        ? error.message
        : 'If an account exists, a reset link is on its way.',
    );
  };
  return (
    <SafeAreaView className="flex-1 justify-center bg-[#edf3ee] px-5">
      <View className="w-full max-w-[480px] self-center rounded-[30px] bg-white p-6">
        <View className="mb-6 h-12 w-12 items-center justify-center rounded-[17px] bg-brand-900">
          <Mail color={colors.white} size={21} />
        </View>
        <Text className="font-extrabold text-[30px] leading-9 text-brand-900">
          Reset your password.
        </Text>
        <Text className="mb-7 mt-2 font-medium text-sm leading-6 text-[#68776e]">
          We’ll email you a secure link to choose a new password.
        </Text>
        <TextInput
          autoCapitalize="none"
          autoComplete="email"
          className="mb-4 min-h-14 rounded-[18px] bg-[#f3f7f3] px-4 font-medium text-base text-brand-900"
          keyboardType="email-address"
          onChangeText={setEmail}
          placeholder="Email address"
          value={email}
        />
        {message ? (
          <Text className="mb-4 rounded-2xl bg-[#f3f7f3] p-3 font-semibold text-sm text-brand-800">
            {message}
          </Text>
        ) : null}
        <Pressable
          className="min-h-14 items-center justify-center rounded-[18px] bg-brand-700"
          disabled={busy}
          onPress={() => void send()}
        >
          <Text className="font-bold text-base text-white">
            {busy ? 'Sending…' : 'Send reset link'}
          </Text>
        </Pressable>
        <Link
          className="mt-4 text-center font-bold text-sm text-brand-700"
          href="/(auth)/sign-in"
        >
          Back to sign in
        </Link>
      </View>
    </SafeAreaView>
  );
}
