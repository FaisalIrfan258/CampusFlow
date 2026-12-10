import { zodResolver } from '@hookform/resolvers/zod';
import { Link, Redirect } from 'expo-router';
import { LockKeyhole, Mail, UserRound } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { authCallbackUrl } from '@/constants/auth';
import { colors } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { supabase, supabaseConfigurationError } from '@/lib/supabase';

const schema = z.object({
  email: z.email('Enter a valid email address'),
  name: z.string(),
  password: z.string().min(6, 'Use at least 6 characters'),
});
type Values = z.infer<typeof schema>;

export default function SignInScreen() {
  const { isLoading, session } = useAuth();
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [message, setMessage] = useState('');
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', name: '', password: '' },
  });
  if (!isLoading && session) return <Redirect href="/(tabs)" />;

  const submit = async ({ email, name, password }: Values) => {
    setMessage('');
    if (!supabase) {
      setMessage(supabaseConfigurationError ?? 'Supabase is not configured.');
      return;
    }
    if (mode === 'signUp' && name.trim().length < 2) {
      setMessage('Enter your full name.');
      return;
    }
    if (mode === 'signUp' && password.length < 8) {
      setMessage('Use at least 8 characters for your password.');
      return;
    }
    const result =
      mode === 'signIn'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { full_name: name.trim() },
              emailRedirectTo: authCallbackUrl,
            },
          });
    if (result.error) {
      setMessage(result.error.message);
      return;
    }
    if (mode === 'signUp' && !result.data.session)
      setMessage('Check your email to confirm your account, then sign in.');
  };

  return (
    <SafeAreaView className="flex-1 justify-center bg-[#edf3ee] px-5">
      <View className="w-full max-w-[480px] self-center rounded-[30px] bg-white p-6">
        <View className="mb-7 h-12 w-12 items-center justify-center rounded-[17px] bg-brand-900">
          <Text className="font-extrabold text-sm text-white">CF</Text>
        </View>
        <Text className="font-extrabold text-[32px] leading-10 text-brand-900">
          {mode === 'signIn' ? 'Welcome back.' : 'Create your space.'}
        </Text>
        <Text className="mb-7 mt-2 font-medium text-sm leading-6 text-[#68776e]">
          Your deadlines follow you securely across CampusFlow devices.
        </Text>
        {mode === 'signUp' ? (
          <View className="mb-4 flex-row items-center rounded-[18px] bg-[#f3f7f3] px-4">
            <UserRound color={colors.brand[700]} size={18} />
            <Controller
              control={control}
              name="name"
              render={({ field }) => (
                <TextInput
                  autoCapitalize="words"
                  autoComplete="name"
                  className="min-h-14 flex-1 px-3 font-medium text-base text-brand-900"
                  onBlur={field.onBlur}
                  onChangeText={field.onChange}
                  placeholder="Full name"
                  value={field.value}
                />
              )}
            />
          </View>
        ) : null}
        <View className="mb-4 flex-row items-center rounded-[18px] bg-[#f3f7f3] px-4">
          <Mail color={colors.brand[700]} size={18} />
          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <TextInput
                autoCapitalize="none"
                autoComplete="email"
                className="min-h-14 flex-1 px-3 font-medium text-base text-brand-900"
                keyboardType="email-address"
                onBlur={field.onBlur}
                onChangeText={field.onChange}
                placeholder="Email address"
                value={field.value}
              />
            )}
          />
        </View>
        {errors.email ? (
          <Text className="-mt-2 mb-3 text-sm text-[#a94739]">
            {errors.email.message}
          </Text>
        ) : null}
        <View className="mb-4 flex-row items-center rounded-[18px] bg-[#f3f7f3] px-4">
          <LockKeyhole color={colors.brand[700]} size={18} />
          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <TextInput
                autoComplete={
                  mode === 'signIn' ? 'current-password' : 'new-password'
                }
                className="min-h-14 flex-1 px-3 font-medium text-base text-brand-900"
                onBlur={field.onBlur}
                onChangeText={field.onChange}
                placeholder="Password"
                secureTextEntry
                value={field.value}
              />
            )}
          />
        </View>
        {errors.password ? (
          <Text className="-mt-2 mb-3 text-sm text-[#a94739]">
            {errors.password.message}
          </Text>
        ) : null}
        {mode === 'signIn' ? (
          <Link
            className="mb-4 self-end font-bold text-sm text-brand-700"
            href="/(auth)/forgot-password"
          >
            Forgot password?
          </Link>
        ) : null}
        {message ? (
          <Text className="mb-4 rounded-2xl bg-[#fff7f5] p-3 font-semibold text-sm text-[#8f3f34]">
            {message}
          </Text>
        ) : null}
        <Pressable
          className="min-h-14 items-center justify-center rounded-[18px] bg-brand-700"
          disabled={isSubmitting}
          onPress={() => void handleSubmit(submit)()}
        >
          {isSubmitting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="font-bold text-base text-white">
              {mode === 'signIn' ? 'Sign in' : 'Create account'}
            </Text>
          )}
        </Pressable>
        <Pressable
          className="mt-4 items-center py-2"
          onPress={() => {
            setMessage('');
            setMode(mode === 'signIn' ? 'signUp' : 'signIn');
          }}
        >
          <Text className="font-bold text-sm text-brand-700">
            {mode === 'signIn'
              ? 'New here? Create an account'
              : 'Already registered? Sign in'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
