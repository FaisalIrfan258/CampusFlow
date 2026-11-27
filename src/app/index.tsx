import { Link } from 'expo-router';
import { ArrowRight, Check, Clock3 } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';

export default function WelcomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-[#edf3ee]">
      <ScrollView
        contentContainerClassName="flex-grow justify-between overflow-hidden px-6 pb-8 pt-5"
        contentContainerStyle={{
          alignSelf: 'center',
          maxWidth: 540,
          width: '100%',
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="absolute -right-24 top-20 h-64 w-64 rounded-full bg-[#d8ebdd]" />
        <View className="absolute -left-16 top-56 h-32 w-32 rounded-full bg-[#e8e2f4] opacity-70" />

        <View className="flex-row items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-[16px] bg-brand-900">
            <Text className="font-extrabold text-sm text-white">CF</Text>
          </View>
          <View>
            <Text className="font-extrabold text-base text-brand-900">
              CampusFlow
            </Text>
            <Text className="font-semibold text-[10px] uppercase tracking-[1.7px] text-brand-700">
              Study, with direction
            </Text>
          </View>
        </View>

        <View className="mt-8">
          <View className="self-start rounded-full border border-[#c9d9cd] bg-white/70 px-3 py-2">
            <Text className="font-bold text-[10px] uppercase tracking-[1.8px] text-brand-700">
              Your semester companion
            </Text>
          </View>
          <Text className="mt-5 max-w-[330px] font-extrabold text-[43px] leading-[49px] text-brand-900">
            Your week, without the scramble.
          </Text>
          <Text className="mt-4 max-w-[320px] font-medium text-[15px] leading-6 text-[#66766c]">
            Keep deadlines visible, priorities honest, and your attention on the
            work in front of you.
          </Text>
        </View>

        <View className="my-8 overflow-hidden rounded-[28px] bg-brand-900 p-5">
          <View className="absolute -right-8 -top-12 h-36 w-36 rounded-full bg-brand-700 opacity-50" />
          <View className="mb-5 flex-row items-center justify-between">
            <Text className="font-bold text-[11px] uppercase tracking-[1.8px] text-[#bcd0c2]">
              Today · two priorities
            </Text>
            <Clock3 color="#b7df91" size={17} strokeWidth={2.2} />
          </View>
          <View className="rounded-[18px] bg-white px-4 py-3.5">
            <View className="flex-row items-center gap-3">
              <View className="h-6 w-6 items-center justify-center rounded-full border border-[#c6d4c9]">
                <View className="h-2 w-2 rounded-full bg-brand-700" />
              </View>
              <View className="flex-1">
                <Text className="font-bold text-sm text-brand-900">
                  Finish research summary
                </Text>
                <Text className="mt-1 font-medium text-[10px] text-[#7b8980]">
                  Research Methods · 17:00
                </Text>
              </View>
            </View>
          </View>
          <View className="mt-2.5 flex-row items-center rounded-[18px] bg-white/10 px-4 py-3">
            <View className="mr-3 h-6 w-6 items-center justify-center rounded-full bg-[#b7df91]">
              <Check color={colors.brand[900]} size={14} strokeWidth={3} />
            </View>
            <Text className="font-semibold text-sm text-white">
              Review sprint notes
            </Text>
          </View>
        </View>

        <View>
          <Link href="/(tabs)" asChild>
            <Pressable className="flex-row items-center justify-between rounded-[20px] bg-brand-700 px-5 py-4 active:bg-brand-800">
              <Text className="font-bold text-sm text-white">
                Enter your workspace
              </Text>
              <View className="h-8 w-8 items-center justify-center rounded-full bg-white/15">
                <ArrowRight color={colors.white} size={17} strokeWidth={2.5} />
              </View>
            </Pressable>
          </Link>
          <Text className="mt-3 text-center font-semibold text-[10px] uppercase tracking-[1.6px] text-[#839087]">
            Designed by Team C
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
