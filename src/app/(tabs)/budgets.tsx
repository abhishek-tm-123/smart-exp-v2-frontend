import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BudgetBar } from '@/components/BudgetBar';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useExpenses } from '@/context/ExpenseContext';

export default function BudgetsScreen() {
  const { budgets, budgetsLoading, budgetsError, refreshBudgets } = useExpenses();

  const totalBudget = budgets.reduce((sum, budget) => sum + budget.limit, 0);
  const totalSpent = budgets.reduce((sum, budget) => sum + budget.spent, 0);
  const remainingBudget = budgets.reduce((sum, budget) => sum + budget.remaining, 0);
  const overallRatio = totalBudget > 0 ? Math.min(1, totalSpent / totalBudget) : 0;
  const overallColor =
    totalSpent > totalBudget
      ? Colors.red
      : overallRatio >= 0.8
        ? Colors.amber
        : Colors.green;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Text style={styles.title}>Budgets</Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.summaryLabel}>Total Budget</Text>
              <Text style={styles.summaryVal}>₹{totalBudget.toLocaleString('en-IN')}</Text>
            </View>
            <View>
              <Text style={styles.summaryLabel}>Spent</Text>
              <Text style={[styles.summaryVal, { color: Colors.red }]}>
                ₹{totalSpent.toLocaleString('en-IN')}
              </Text>
            </View>
            <View>
              <Text style={styles.summaryLabel}>Remaining</Text>
              <Text style={[styles.summaryVal, { color: overallColor }]}>
                {remainingBudget >= 0
                  ? `₹${remainingBudget.toLocaleString('en-IN')}`
                  : `-₹${Math.abs(remainingBudget).toLocaleString('en-IN')}`}
              </Text>
            </View>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${overallRatio * 100}%`, backgroundColor: overallColor },
              ]}
            />
          </View>
        </View>

        {budgetsLoading && <ActivityIndicator color={Colors.green} style={styles.feedback} />}
        {!!budgetsError && (
          <View style={styles.feedbackBlock}>
            <Text style={styles.feedbackText}>{budgetsError}</Text>
            <Pressable onPress={() => void refreshBudgets()}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        )}
        {!budgetsLoading && !budgetsError && budgets.length === 0 && (
          <Text style={styles.feedbackText}>
            No budgets yet. Ask the assistant to create one.
          </Text>
        )}

        {budgets.map((budget) => (
          <BudgetBar
            key={budget.id}
            category={budget.category}
            spent={budget.spent}
            limit={budget.limit}
            percentageUsed={budget.percentage_used}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 26,
    color: Colors.text,
  },
  summaryCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.line,
    marginBottom: Spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  summaryLabel: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.dim,
  },
  summaryVal: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.text,
    marginTop: 2,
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
  feedback: {
    marginVertical: Spacing.md,
  },
  feedbackBlock: {
    marginVertical: Spacing.md,
    alignItems: 'center',
    gap: 8,
  },
  feedbackText: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.dim,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  retryText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.green,
  },
});
