
import React from 'react';
import { View, StyleSheet } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

function Skeleton({ width, height }: {
  width: number | `${number}%`;
  height: number;
}) {
  return (
    <View
      style={[
        styles.skeleton,
        { width, height },
      ]}
    />
  );
}

export default function AnalyticsSkeleton() {
  return (
    <View style={styles.container}>
      {/* Spending */}
      <View style={styles.card}>
        <Skeleton width={120} height={14} />
        <View style={styles.space}>
          <Skeleton width={180} height={34} />
        </View>
        <View style={styles.space}>
          <Skeleton width="85%" height={13} />
        </View>
      </View>

      {/* Chart */}
      <View style={styles.card}>
        <Skeleton width={150} height={18} />
        <View style={styles.chart}>
          <Skeleton width={48} height={85} />
          <Skeleton width={48} height={120} />
        </View>
      </View>

      {/* Categories */}
      <View style={styles.card}>
        <Skeleton width={170} height={18} />

        {[1, 2, 3, 4].map((item) => (
          <View key={item} style={styles.category}>
            <View style={styles.row}>
              <Skeleton width="30%" height={13} />
              <Skeleton width="25%" height={13} />
            </View>
            <View style={styles.space}>
              <Skeleton width={`${90 - item * 12}%`} height={6} />
            </View>
          </View>
        ))}
      </View>

      {/* Summary */}
      <View style={styles.card}>
        <Skeleton width={100} height={18} />
        <View style={styles.space}>
          <Skeleton width="85%" height={14} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  skeleton: {
    backgroundColor: Colors.line,
    borderRadius: 6,
  },
  space: {
    marginTop: 12,
  },
  chart: {
    height: 150,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 40,
    paddingBottom: 20,
    marginTop: 10,
  },
  category: {
    marginTop: 18,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
