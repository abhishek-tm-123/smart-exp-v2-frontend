import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Colors, Fonts } from '@/constants/theme';

export interface DiscNode {
  key: string;
  label: string;
  value: number;
  accent?: string;
}

interface DataDiscProps {
  nodes: DiscNode[];
}

const DISC_SIZE = 300;
const SWIPE_THRESHOLD = 38;

export function DataDisc({ nodes }: DataDiscProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const transition = useSharedValue(1);
  const dragX = useSharedValue(0);

  const finishSwipe = (direction: number) => {
    setActiveIndex((current) => (current + direction + nodes.length) % nodes.length);
    transition.value = 0;
    transition.value = withSpring(1, { damping: 18, stiffness: 150 });
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onUpdate((event) => {
      dragX.value = Math.max(-70, Math.min(70, event.translationX));
    })
    .onEnd((event) => {
      const distance = Math.abs(event.translationX);
      const velocity = Math.abs(event.velocityX);
      if (distance > SWIPE_THRESHOLD || velocity > 650) {
        runOnJS(finishSwipe)(event.translationX < 0 || event.velocityX < 0 ? 1 : -1);
      }
      dragX.value = withSpring(0, { damping: 18, stiffness: 170 });
    });

  const metricStyle = useAnimatedStyle(() => ({
    opacity: withTiming(transition.value, { duration: 180 }),
    transform: [
      { translateX: dragX.value * 0.18 },
      { scale: 0.96 + transition.value * 0.04 },
    ],
  }));

  const activeNode = nodes[activeIndex] ?? nodes[0];
  if (!activeNode) return null;

  return (
    <View style={styles.wrapper}>
      <GestureDetector gesture={pan}>
        <View style={styles.disc} accessibilityRole="adjustable" accessibilityLabel={`${activeNode.label}, ${activeNode.value.toLocaleString('en-IN')} rupees. Swipe to change metric.`}>
          <View style={styles.outerRing} />
          <View style={styles.innerRing} />
          <Animated.View style={[styles.metric, metricStyle]}>
            <View style={[styles.iconDot, { backgroundColor: activeNode.accent ?? Colors.green }]} />
            <Text style={styles.label}>{activeNode.label}</Text>
            <Text style={styles.amount}>₹{activeNode.value.toLocaleString('en-IN')}</Text>
            <Text style={styles.caption}>SmartExp overview</Text>
          </Animated.View>
        </View>
      </GestureDetector>
      <Text style={styles.hint}>↔  Drag to explore</Text>
      <View style={styles.pagination}>
        {nodes.map((node, index) => (
          <View key={node.key} style={[styles.pageDot, index === activeIndex && styles.pageDotActive]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', justifyContent: 'center', marginVertical: 10 },
  disc: { width: DISC_SIZE, height: DISC_SIZE, alignItems: 'center', justifyContent: 'center' },
  outerRing: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: DISC_SIZE / 2, borderWidth: 1, borderColor: '#E4E2DF' },
  innerRing: { width: DISC_SIZE - 22, height: DISC_SIZE - 22, borderRadius: (DISC_SIZE - 22) / 2, backgroundColor: '#ECEBE9', alignItems: 'center', justifyContent: 'center' },
  metric: { position: 'absolute', width: 218, height: 218, borderRadius: 109, backgroundColor: Colors.card, alignItems: 'center', justifyContent: 'center', padding: 18, shadowColor: '#4C433E', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 20, elevation: 3 },
  iconDot: { width: 10, height: 10, borderRadius: 5, marginBottom: 10 },
  label: { fontFamily: Fonts.regular, fontSize: 15, color: Colors.dim },
  amount: { fontFamily: Fonts.bold, fontSize: 31, color: Colors.text, marginTop: 6 },
  caption: { fontFamily: Fonts.regular, fontSize: 11, color: Colors.inactive, marginTop: 7 },
  hint: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.dim, marginTop: 10 },
  pagination: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  pageDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#D5D3D0' },
  pageDotActive: { width: 16, backgroundColor: Colors.green },
});
