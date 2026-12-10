import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PasswordUpdateForm } from '@/components/features/password-update-form';

export default function ChangePasswordScreen() {
  return (
    <SafeAreaView className="flex-1 justify-center bg-[#edf3ee] px-5">
      <PasswordUpdateForm
        description="Use a unique password with at least eight characters."
        onSuccess={() => router.replace('/(tabs)/tasks')}
        submitLabel="Change password"
        title="Change your password."
      />
    </SafeAreaView>
  );
}
