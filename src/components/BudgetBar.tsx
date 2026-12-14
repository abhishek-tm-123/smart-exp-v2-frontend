import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';

interface BudgetBarProps {
  category: string;
  spent: number;
  limit: number;
  percentageUsed: number;
}

export function BudgetBar({
  category,
  spent,
  limit,
  percentageUsed,
}: BudgetBarProps) {
  const ratio = percentageUsed / 100;
  const clamped = Math.min(1, Math.max(0, ratio));
  const isExceeded = spent > limit;
  const isWarning = !isExceeded && ratio >= 0.8;

  const barColor = isExceeded
    ? Colors.red
    : isWarning
    ? Colors.amber
    : Colors.green;

  return (
    <View style={styles.card}>
      <Text style={styles.category}>{category}</Text>

      <View style={styles.amountsRow}>
        <Text style={styles.spent}>
          ₹{spent.toLocaleString('en-IN')} / ₹{limit.toLocaleString('en-IN')}
        </Text>
        {isExceeded ? (
          <Text style={[styles.status, { color: Colors.red }]}>
            Exceeded by ₹{(spent - limit).toLocaleString('en-IN')}
          </Text>
        ) : (
          <Text style={[styles.status, { color: barColor }]}>
            ₹{(limit - spent).toLocaleString('en-IN')} left
          </Text>
        )}
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${clamped * 100}%`, backgroundColor: barColor },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.md,
    borderWidth: 0,
    marginBottom: Spacing.sm,
  },
  category: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.text,
    marginBottom: 6,
  },
  amountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  spent: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.dim,
  },
  status: {
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
  track: {
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.line,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});
