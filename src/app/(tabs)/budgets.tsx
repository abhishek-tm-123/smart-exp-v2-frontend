import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus } from 'lucide-react-native';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { BudgetItem, Category, useExpenses } from '@/context/ExpenseContext';
import { BudgetBar } from '@/components/BudgetBar';

const ALL_CATEGORIES: Category[] = [
  'Food',
  'Travel',
  'Shopping',
  'Entertainment',
  'Recharge',
  'Bills',
];

export default function BudgetsScreen() {
  const {
    budgets,
    budgetsLoading,
    budgetsError,
    refreshBudgets,
    addBudget,
  } = useExpenses();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category>('Food');
  const [limitInput, setLimitInput] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<BudgetItem | null>(null);

  const totalBudget = budgets.reduce((sum, budget) => sum + budget.limit, 0);
  const totalSpent = budgets.reduce((sum, budget) => sum + budget.spent, 0);
  const remainingBudget = budgets.reduce((sum, budget) => sum + budget.remaining, 0);

  const openAdd = () => {
    setEditingBudget(null);
    setSelectedCategory('Food');
    setLimitInput('');
    setModalVisible(true);
  };

  const openEdit = (item: BudgetItem) => {
    setEditingBudget(item);
    setSelectedCategory(item.category);
    setLimitInput(String(item.limit));
    setModalVisible(true);
  };

  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const num = Number(limitInput);
    if (!num || num <= 0) return;
    if (editingBudget) return;
    setSaving(true);
    setSaveError(null);
    try {
      await addBudget(selectedCategory, num);
      setModalVisible(false);
      setLimitInput('');
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Failed to create budget.');
    } finally {
      setSaving(false);
    }
  };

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
          <Pressable style={styles.addBtn} onPress={openAdd}>
            <Plus size={18} color={Colors.bg} />
            <Text style={styles.addBtnText}>Add Budget</Text>
          </Pressable>
        </View>

        {/* Overall Summary Card */}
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
          <Text style={styles.feedbackText}>No budgets yet. Add a budget to get started.</Text>
        )}

        {/* Category Budgets */}
        {budgets.map((b) => (
          <BudgetBar
            key={b.id}
            category={b.category}
            spent={b.spent}
            limit={b.limit}
            percentageUsed={b.percentage_used}
            onEdit={() => openEdit(b)}
            onDelete={() => setDeleteTarget(b)}
            showActions={false}
          />
        ))}
      </ScrollView>

      {/* Add / Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingBudget ? `Edit ${editingBudget.category} Budget` : 'Add Budget'}
            </Text>

            {!editingBudget && (
              <View style={styles.catGrid}>
                {ALL_CATEGORIES.map((cat) => {
                  const active = cat === selectedCategory;
                  return (
                    <Pressable
                      key={cat}
                      onPress={() => setSelectedCategory(cat)}
                      style={[styles.catChip, active && styles.catChipActive]}
                    >
                      <Text
                        style={[
                          styles.catChipText,
                          active && styles.catChipTextActive,
                        ]}
                      >
                        {cat}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}

            <Text style={styles.modalLabel}>Monthly Limit (₹)</Text>
            <TextInput
              style={styles.modalInput}
              keyboardType="numeric"
              placeholder="e.g. 4000"
              placeholderTextColor={Colors.dim}
              value={limitInput}
              onChangeText={setLimitInput}
            />

            {!!saveError && <Text style={styles.feedbackText}>{saveError}</Text>}

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                {saving ? <ActivityIndicator color={Colors.bg} /> : <Text style={styles.saveText}>Save</Text>}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal visible={!!deleteTarget} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Delete Budget?</Text>
            <Text style={styles.deleteMsg}>
              Remove the {deleteTarget?.category} budget limit?
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setDeleteTarget(null)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.saveBtn, { backgroundColor: Colors.red }]}
                onPress={() => {
                  setDeleteTarget(null);
                }}
              >
                <Text style={styles.saveText}>Close</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 26,
    color: Colors.text,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.green,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  addBtnText: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.bg,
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  modalTitle: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.md,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.line,
    backgroundColor: Colors.bg,
  },
  catChipActive: {
    borderColor: Colors.green,
    backgroundColor: Colors.greenDark,
  },
  catChipText: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.dim,
  },
  catChipTextActive: {
    fontFamily: Fonts.bold,
    color: Colors.green,
  },
  modalLabel: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.dim,
    marginBottom: 6,
  },
  modalInput: {
    backgroundColor: Colors.bg,
    borderRadius: Radius.input,
    borderWidth: 1,
    borderColor: Colors.line,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontFamily: Fonts.regular,
    fontSize: 16,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  cancelText: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.dim,
  },
  saveBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    backgroundColor: Colors.green,
  },
  saveText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.bg,
  },
  deleteMsg: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.dim,
    marginBottom: Spacing.md,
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
