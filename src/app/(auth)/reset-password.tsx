import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PasswordUpdateForm } from '@/components/features/password-update-form';
import { supabase } from '@/lib/supabase';

export default function ResetPasswordScreen() {
  return (
    <SafeAreaView className="flex-1 justify-center bg-[#edf3ee] px-5">
      <PasswordUpdateForm
        description="Choose a new password for your CampusFlow account."
        onSuccess={() => {
          void supabase?.auth.signOut();
          router.replace('/(auth)/sign-in');
        }}
        submitLabel="Reset password"
        title="Choose a new password."
      />
    </SafeAreaView>
  );
}
