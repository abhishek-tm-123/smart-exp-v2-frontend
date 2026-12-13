import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { Category, useExpenses } from '@/context/ExpenseContext';
import AnalyticsSkeleton from '@/components/AnalyticsSkeleton';

// import { summaryApi } from '@/services/analytics'; 

type Period = 'Daily' | 'Weekly' | 'Monthly' | 'Yearly';
const PERIODS: Period[] = ['Daily', 'Weekly', 'Monthly', 'Yearly'];

export default function AnalyticsScreen() {
  const { analyticsSummary, analyticsLoading, fetchAnalytics } = useExpenses();
  const [period, setPeriod] = useState<Period>('Monthly');
  const [referenceNow] = useState(() => Date.now());

  // useEffect(()=>{
  //   const fetchSummary = async () => {
  //       try {
  //           const data = await summaryApi("2026-12-01", "2026-12-10");
  //           console.log(data);
  //       } catch (error) {
  //           console.log("Summary API Error:", error);
  //       }
  //   };

  //   fetchSummary();
  // },[])

  useEffect(() => {
    fetchAnalytics(period)
  }, [period])

  const spent = Number(analyticsSummary?.total_expenses ?? 0);
  const income = Number(analyticsSummary?.total_income ?? 0);
  const categoryTotals = [...(analyticsSummary?.by_category ?? [])]
    .map((c) => [c.category, Number(c.total)] as [string, number])
    .sort((a, b) => b[1] - a[1]);
  const highestCategory = categoryTotals[0] ?? null;

  const maxBar = Math.max(income, spent, 1);
  const incomeHeight = Math.max(8, (income / maxBar) * 110);
  const spentHeight = Math.max(8, (spent / maxBar) * 110);

  return (

    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Analytics</Text>

        {/* Filter Chips */}
        <View style={styles.chipsRow}>
          {PERIODS.map((p) => {
            const active = p === period;
            return (
              <Pressable
                key={p}
                onPress={() => setPeriod(p)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {p}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {
          analyticsLoading ? (<AnalyticsSkeleton />) : (

            <>
              {/* Spent Amount */}
              <View style={styles.card}>
                <Text style={styles.cardLabel}>{period} Spending</Text>
                <Text style={styles.spentAmount}>₹{spent.toLocaleString('en-IN')}</Text>
                <Text style={styles.trendText}>
                  {spent === 0
                    ? 'No expenses recorded in this period.'
                    : income > spent
                      ? `Saving ₹${(income - spent).toLocaleString('en-IN')} vs income`
                      : `Spending exceeds income by ₹${(spent - income).toLocaleString('en-IN')}`}
                </Text>
              </View>

              {/* Income vs Expenses Bar Chart */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Income vs Expenses</Text>
                <View style={styles.chartWrap}>
                  <Svg width={220} height={150}>
                    <Rect
                      x={40}
                      y={125 - incomeHeight}
                      width={48}
                      height={incomeHeight}
                      rx={8}
                      fill={Colors.green}
                    />
                    <SvgText
                      x={64}
                      y={144}
                      fill={Colors.dim}
                      fontSize={12}
                      textAnchor="middle"
                    >
                      Income
                    </SvgText>

                    <Rect
                      x={132}
                      y={125 - spentHeight}
                      width={48}
                      height={spentHeight}
                      rx={8}
                      fill={Colors.red}
                    />
                    <SvgText
                      x={156}
                      y={144}
                      fill={Colors.dim}
                      fontSize={12}
                      textAnchor="middle"
                    >
                      Expenses
                    </SvgText>
                  </Svg>
                </View>
              </View>

              {/* Category Breakdown */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Category Breakdown</Text>
                {categoryTotals.length === 0 ? (
                  <Text style={styles.emptyText}>No category data for {period.toLowerCase()}.</Text>
                ) : (
                  categoryTotals.map(([cat, amount]) => {
                    const pct = spent > 0 ? Math.round((amount / spent) * 100) : 0;
                    return (
                      <View key={cat} style={styles.catRow}>
                        <View style={styles.catHeader}>
                          <Text style={styles.catName}>{cat}</Text>
                          <Text style={styles.catVal}>
                            ₹{amount.toLocaleString('en-IN')} ({pct}%)
                          </Text>
                        </View>
                        <View style={styles.track}>
                          <View style={[styles.fill, { width: `${pct}%` }]} />
                        </View>
                      </View>
                    );
                  })
                )}
              </View>

              {/* Highest Category & Summary */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Summary</Text>
                <Text style={styles.summaryLine}>
                  Highest Category:{' '}
                  <Text style={styles.highlight}>
                    {highestCategory
                      ? `${highestCategory[0]} (₹${highestCategory[1].toLocaleString('en-IN')})`
                      : 'None'}
                  </Text>
                </Text>

              </View>
            </>
          )
        }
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
    gap: Spacing.md,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 26,
    color: Colors.text,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  chipActive: {
    backgroundColor: Colors.greenDark,
    borderColor: Colors.green,
  },
  chipText: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.dim,
  },
  chipTextActive: {
    fontFamily: Fonts.bold,
    color: Colors.green,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  cardLabel: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.dim,
  },
  spentAmount: {
    fontFamily: Fonts.bold,
    fontSize: 30,
    color: Colors.text,
    marginTop: 4,
  },
  trendText: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.green,
    marginTop: 4,
  },
  cardTitle: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  chartWrap: {
    alignItems: 'center',
  },
  catRow: {
    marginBottom: Spacing.sm,
  },
  catHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  catName: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.text,
  },
  catVal: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.dim,
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.line,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Colors.green,
  },
  emptyText: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.dim,
  },
  summaryLine: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.dim,
    marginBottom: 4,
  },
  highlight: {
    fontFamily: Fonts.bold,
    color: Colors.text,
  },
});
