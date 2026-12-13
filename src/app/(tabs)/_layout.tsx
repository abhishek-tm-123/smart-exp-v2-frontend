import { Tabs } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarChart3, Home, Sparkles, User, Wallet } from 'lucide-react-native';
import { useEffect } from 'react';

import { Colors, Fonts } from '@/constants/theme';

const ACCENT = '#B7220F';
const TAB_CONFIG: Record<string, { label: string; Icon: typeof Home }> = {
  index: { label: 'Home', Icon: Home },
  analytics: { label: 'Analytics', Icon: BarChart3 },
  assistant: { label: 'Assistant', Icon: Sparkles },
  budgets: { label: 'Budgets', Icon: Wallet },
  profile: { label: 'Profile', Icon: User },
};

function CustomTabBar({ state, navigateToTab }: { state: any; navigateToTab: (routeKey: string) => void }) {
  const insets = useSafeAreaInsets();
  const barWidth = useSharedValue(0);
  const bubbleLeft = useSharedValue(0);
  const bubbleXScale = useSharedValue(1);
  const count = Math.max(state.routes.length, 1);

  useEffect(() => {
    const bubbleWidth = 58;
    const horizontalInset = 7;
    const usableWidth = Math.max(0, barWidth.value - horizontalInset * 2);
    const slot = usableWidth / count;
    const target = horizontalInset + slot * state.index + (slot - bubbleWidth) / 2;
    const direction = target >= bubbleLeft.value ? 1 : -1;
    bubbleXScale.value = withSequence(
      withTiming(direction > 0 ? 1.18 : 0.88, { duration: 180 }),
      withSpring(1, { damping: 17, stiffness: 150 }),
    );
    bubbleLeft.value = withSpring(target, { duration: 460, dampingRatio: 0.82 });
  }, [state.index, count, barWidth, bubbleLeft, bubbleXScale]);

  const bubbleStyle = useAnimatedStyle(() => ({
    left: bubbleLeft.value,
    transform: [{ translateY: -15 }, { scaleX: bubbleXScale.value }],
  }));
  return (
    <View style={[styles.outer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View
        style={styles.bar}
        onLayout={(event) => {
          const width = event.nativeEvent.layout.width;
          barWidth.value = width;
          const inset = 7;
          const slot = (width - inset * 2) / count;
          bubbleLeft.value = inset + slot * state.index + (slot - 58) / 2;
        }}
      >
        <Animated.View pointerEvents="none" style={[styles.bubble, bubbleStyle]} />
        {state.routes.map((route: any, index: number) => {
          const item = TAB_CONFIG[route.name];
          if (!item) return null;
          const active = state.index === index;
          const { Icon, label } = item;
          return (
            <Pressable
              key={route.key}
              onPress={() => !active && navigateToTab(route.key)}
              style={styles.tab}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: active }}
            >
              <View style={[styles.iconPosition, active && styles.iconPositionActive]}>
                <Icon size={21} color={active ? '#FFFFFF' : '#777777'} strokeWidth={2} />
              </View>
              <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <CustomTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="analytics" />
      <Tabs.Screen name="assistant" />
      <Tabs.Screen name="budgets" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  outer: { backgroundColor: 'transparent', paddingHorizontal: '4%', paddingTop: 19, overflow: 'visible', alignItems: 'center' },
  bar: {
    width: '100%', maxWidth: 500, height: 78, flexDirection: 'row', position: 'relative',
    backgroundColor: '#FFFFFF', borderRadius: 27, paddingHorizontal: 7, paddingTop: 8, paddingBottom: 7,
    alignItems: 'center', justifyContent: 'space-around', overflow: 'visible', borderWidth: 1, borderColor: '#E5E1DC',
    shadowColor: '#29221E', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.09, shadowRadius: 13, elevation: 5,
  },
  tab: { flex: 1, minWidth: 0, height: 60, alignItems: 'center', justifyContent: 'flex-end', gap: 3, zIndex: 2 },
  iconPosition: { width: 58, height: 36, alignItems: 'center', justifyContent: 'center' },
  iconPositionActive: { transform: [{ translateY: -20 }] },
  label: { fontFamily: Fonts.regular, fontSize: 10, lineHeight: 13, color: '#777777', textAlign: 'center' },
  labelActive: { color: ACCENT },
  bubble: { position: 'absolute', top: 0, width: 58, height: 58, borderRadius: 29, backgroundColor: ACCENT, zIndex: 1, shadowColor: ACCENT, shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.23, shadowRadius: 8, elevation: 8 },
});
