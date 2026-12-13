import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { ParsedExpense } from '@/utils/parseExpense';

interface ConfirmCardProps {
  expense: ParsedExpense;
  status: 'pending' | 'confirmed' | 'cancelled';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmCard({
  expense,
  status,
  onConfirm,
  onCancel,
}: ConfirmCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.header}>Confirm Expense</Text>
      <View style={styles.row}>
        <Text style={styles.label}>Amount</Text>
        <Text style={styles.value}>₹{expense.amount.toLocaleString('en-IN')}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Category</Text>
        <Text style={styles.value}>{expense.category}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Description</Text>
        <Text style={styles.value}>{expense.description}</Text>
      </View>

      {status === 'pending' ? (
        <View style={styles.actions}>
          <Pressable style={styles.cancelBtn} onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
          <Pressable style={styles.confirmBtn} onPress={onConfirm}>
            <Text style={styles.confirmText}>Confirm</Text>
          </Pressable>
        </View>
      ) : (
        <Text
          style={[
            styles.statusText,
            { color: status === 'confirmed' ? Colors.green : Colors.dim },
          ]}
        >
          {status === 'confirmed' ? 'Saved to transactions' : 'Discarded'}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.line,
    marginBottom: Spacing.sm,
    maxWidth: '88%',
  },
  header: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.green,
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.dim,
  },
  value: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.text,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  cancelText: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.dim,
  },
  confirmBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.green,
  },
  confirmText: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.bg,
  },
  statusText: {
    fontFamily: Fonts.italic,
    fontSize: 13,
    marginTop: Spacing.xs,
  },
});
