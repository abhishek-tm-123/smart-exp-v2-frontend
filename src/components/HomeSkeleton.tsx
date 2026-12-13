
import React from 'react';
import { View, StyleSheet } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

function Skeleton({ width, height, radius = 6 }: {
  width: number | `${number}%`;
  height: number;
  radius?: number;
}) {
  return (
    <View
      style={[
        styles.skeleton,
        { width, height, borderRadius: radius },
      ]}
    />
  );
}

export default function HomeSkeleton() {
  return (
    <View style={styles.container}>
      {/* Greeting */}
      <Skeleton width="55%" height={30} />

      {/* Summary */}
      <View style={styles.summaryRow}>
        {[1, 2, 3].map((item) => (
          <View key={item} style={styles.summaryItem}>
            <Skeleton width="55%" height={12} />
            <Skeleton width="80%" height={20} />
          </View>
        ))}
      </View>

      {/* Data Disc placeholder */}
      <View style={styles.discContainer}>
        <View style={styles.discOuter}>
          <View style={styles.discInner}>
            <Skeleton width={65} height={14} />
            <Skeleton width={85} height={20} />
          </View>
        </View>
      </View>

      {/* Budget */}
      <View style={styles.budgetSection}>
        <View style={styles.budgetHeader}>
          <Skeleton width={110} height={14} />
          <Skeleton width={90} height={14} />
        </View>
        <Skeleton width="100%" height={7} radius={5} />
      </View>

      {/* Recent Transactions */}
      <Skeleton width={160} height={20} />

      {[1, 2, 3, 4].map((item) => (
        <View key={item} style={styles.transactionRow}>
          <Skeleton width={42} height={42} radius={21} />
          <View style={styles.transactionDetails}>
            <Skeleton width="55%" height={14} />
            <Skeleton width="35%" height={11} />
          </View>
          <Skeleton width={65} height={16} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Spacing.sm,
  },
  skeleton: {
    backgroundColor: Colors.line,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    marginTop: Spacing.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.line,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 7,
  },
  discContainer: {
    height: 260,
    justifyContent: 'center',
    alignItems: 'center',
  },
  discOuter: {
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: Colors.line,
    justifyContent: 'center',
    alignItems: 'center',
  },
  discInner: {
    width: 125,
    height: 125,
    borderRadius: 63,
    backgroundColor: Colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  budgetSection: {
    marginBottom: Spacing.md,
    gap: 9,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderColor: Colors.line,
  },
  transactionDetails: {
    flex: 1,
    gap: 7,
  },
});
