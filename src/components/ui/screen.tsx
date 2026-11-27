import type { PropsWithChildren } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ScreenProps extends PropsWithChildren {
  className?: string;
}

export function Screen({ children, className = '' }: ScreenProps) {
  return (
    <SafeAreaView
      className={`flex-1 bg-[#edf3ee] ${className}`}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        contentContainerClassName="flex-grow px-5 pb-32 pt-5"
        contentContainerStyle={{
          alignSelf: 'center',
          maxWidth: 640,
          width: '100%',
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
