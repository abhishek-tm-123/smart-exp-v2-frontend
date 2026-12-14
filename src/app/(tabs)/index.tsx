import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useExpenses } from '@/context/ExpenseContext';
import { DataDisc, DiscNode } from '@/components/DataDisc';
import { TransactionList } from '@/components/TransactionList';
import HomeSkeleton from '@/components/HomeSkeleton';

export default function HomeScreen() {
  const {
    profile,
    transactions,
    listTransactions,
    transactionsLoading,
    totalIncome,
    totalExpenses,
    balance,
    totalBudget,
    remainingBudget,
  } = useExpenses();

  useEffect(() => {
    void listTransactions();
  }, [listTransactions]);

  const savings = Math.max(0, totalIncome - totalExpenses);
  const billsTotal = transactions
    .filter((t) => t.transaction_type === 'expense' && (t.category === 'Bills' || t.category === 'Recharge'))
    .reduce((sum, t) => sum + t.amount, 0);

  const discNodes: DiscNode[] = [
    { key: 'expense', label: 'Expense', value: totalExpenses, accent: Colors.red },
    { key: 'budget', label: 'Budget', value: totalBudget, accent: Colors.amber },
    { key: 'income', label: 'Income', value: totalIncome, accent: Colors.green },
    { key: 'balance', label: 'Balance', value: balance, accent: Colors.text },
    { key: 'savings', label: 'Savings', value: savings, accent: Colors.green },
    { key: 'bills', label: 'Goals/Bills', value: billsTotal, accent: Colors.dim },
  ];

  const budgetRatio = totalBudget > 0 ? Math.min(1, totalExpenses / totalBudget) : 0;
  const budgetColor =
    totalExpenses > totalBudget
      ? Colors.red
      : budgetRatio >= 0.8
      ? Colors.amber
      : Colors.green;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>

      <View style={styles.container}>

        {transactionsLoading ? (<HomeSkeleton/>):(
          <>
            {/* Greeting (no hamburger, no profile button) */}
            <Text style={styles.greeting}>Hi, {profile.name}</Text>

            {/* Balance, Income, Expenses summary row */}
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Balance</Text>
                <Text style={styles.summaryValue}>₹{balance.toLocaleString('en-IN')}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Income</Text>
                <Text style={[styles.summaryValue, { color: Colors.green }]}>
                  ₹{totalIncome.toLocaleString('en-IN')}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Expenses</Text>
                <Text style={[styles.summaryValue, { color: Colors.red }]}>
                  ₹{totalExpenses.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>

            {/* Rotating 6-node Data Disc */}
            <DataDisc nodes={discNodes} />

            {/* Monthly Budget Progress Bar */}
            <View style={styles.budgetSection}>
              <View style={styles.budgetHeader}>
                <Text style={styles.budgetTitle}>Monthly Budget</Text>
                <Text style={[styles.budgetLeft, { color: budgetColor }]}>
                  {remainingBudget >= 0
                    ? `₹${remainingBudget.toLocaleString('en-IN')} left`
                    : `Exceeded by ₹${Math.abs(remainingBudget).toLocaleString('en-IN')}`}
                </Text>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${budgetRatio * 100}%`, backgroundColor: budgetColor },
                  ]}
                />
              </View>
            </View>

            {/* Recent Transactions */}
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <TransactionList transactions={transactions} />
          
        
          </>
        )}
      </View>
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
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
  },
  greeting: {
    fontFamily: Fonts.bold,
    fontSize: 26,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.line,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.dim,
  },
  summaryValue: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.text,
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 26,
    backgroundColor: Colors.line,
  },
  budgetSection: {
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  budgetTitle: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.dim,
  },
  budgetLeft: {
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.line,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  sectionTitle: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
});
