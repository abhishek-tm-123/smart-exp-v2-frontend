import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { Colors, Fonts, Spacing } from '@/constants/theme';
import { Transaction } from '@/context/ExpenseContext';

interface TransactionListProps {
  transactions: Transaction[];
}

export function TransactionList({ transactions }: TransactionListProps) {
  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isIncome = item.transaction_type === 'income';
          return (
            <View style={styles.row}>
              <View style={styles.left}>
                <Text style={styles.title} numberOfLines={1}>
                  {item.merchant}
                </Text>
                <Text style={styles.meta}>
                  {item.category} • {formatDate(item.transaction_date)}
                </Text>
              </View>
              <Text
                style={[
                  styles.amount,
                  { color: isIncome ? Colors.green : Colors.text },
                ]}
              >
                {isIncome ? '+' : '-'}₹{item.amount.toLocaleString('en-IN')}
              </Text>
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.empty}>No transactions yet.</Text>
        }
      />

      <LinearGradient
        colors={[Colors.bg, 'rgba(242, 242, 241, 0)']}
        style={styles.topFade}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['rgba(242, 242, 241, 0)', Colors.bg]}
        style={styles.bottomFade}
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  listContent: {
    paddingVertical: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.line,
  },
  left: {
    flex: 1,
    paddingRight: Spacing.md,
  },
  title: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.text,
  },
  meta: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.dim,
    marginTop: 2,
  },
  amount: {
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
  empty: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.dim,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
  topFade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 16,
  },
  bottomFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 20,
  },
});
