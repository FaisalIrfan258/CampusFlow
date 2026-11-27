import { Text } from 'react-native';

import { Screen } from '@/components/ui/screen';

export default function SignInPlaceholderScreen() {
  return (
    <Screen className="justify-center">
      <Text className="text-center font-bold text-2xl text-slate-900">
        Authentication is planned for a future sprint.
      </Text>
    </Screen>
  );
}
