import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { ApiError, setAuthExpiredHandler } from '@/services/apiClient';

import { getSpendingSummaryApi, type SpendingSummary } from '@/services/analytics';
import { loginApi, signupApi, getMyProfile } from '@/services/auth';
import {
  getBudgetStatusApi,
  listBudgetsApi,
  type BudgetResponse,
  type BudgetStatusResponse,
} from '@/services/budgets';
import { listTransactionsApi } from '@/services/transactions';

export type Category =
  | 'Food'
  | 'Travel'
  | 'Shopping'
  | 'Entertainment'
  | 'Recharge'
  | 'Bills';

export interface Transaction {
  id: string;
  merchant: string;
  amount: number;
  category: Category;
  transaction_type: 'expense' | 'income';
  transaction_date: string;
}

export interface BudgetItem {
  id: number;
  category: Category;
  limit: number;
  period_start: string;
  period_end: string;
  created_at: string;
  spent: number;
  remaining: number;
  percentage_used: number;
}

export interface UserProfile {
  name: string;
  email: string;
  currency: string;
  notificationsEnabled: boolean;
}

type AnalyticsPeriod = 'Daily' | 'Weekly' | 'Monthly' | 'Yearly';

interface ExpenseContextValue {
  transactions: Transaction[];
  transactionsLoading: boolean;
  analyticsSummary: SpendingSummary | null;
  analyticsLoading: boolean;
  budgets: BudgetItem[];
  budgetsLoading: boolean;
  budgetsError: string | null;
  profile: UserProfile;
  isAuthenticated: boolean;
  isLoading: boolean;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  totalBudget: number;
  remainingBudget: number;
  listTransactions: () => Promise<void>;
  fetchAnalytics: (period: AnalyticsPeriod) => Promise<void>;
  refreshDashboard: (period: AnalyticsPeriod) => Promise<void>;
  refreshBudgets: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => void;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const STORAGE_KEYS = {
  PROFILE: '@smartexp_profile_v1',
  AUTH: '@smartexp_auth_v1',
} as const;

const DEFAULT_PROFILE: UserProfile = {
  name: 'Abhishek',
  email: 'abhishek@smartexp.ai',
  currency: 'INR (₹)',
  notificationsEnabled: true,
};

function mapBudget(budget: BudgetResponse, status?: BudgetStatusResponse): BudgetItem {
  return {
    id: budget.id,
    category: budget.category as Category,
    limit: Number(budget.amount),
    period_start: budget.period_start,
    period_end: budget.period_end,
    created_at: budget.created_at,
    spent: Number(status?.spent ?? 0),
    remaining: Number(status?.remaining ?? budget.amount),
    percentage_used: Number(status?.percentage_used ?? 0),
  };
}

const ExpenseContext = createContext<ExpenseContextValue | undefined>(undefined);

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [analyticsSummary, setAnalyticsSummary] = useState<SpendingSummary | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [budgets, setBudgets] = useState<BudgetItem[]>([]);
  const [budgetsLoading, setBudgetsLoading] = useState(false);
  const [budgetsError, setBudgetsError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const refreshBudgets = useCallback(async () => {
    setBudgetsLoading(true);
    setBudgetsError(null);
    try {
      const [list, statuses] = await Promise.all([listBudgetsApi(), getBudgetStatusApi()]);
      const statusById = new Map(statuses.map((status) => [status.id, status]));
      setBudgets(list.map((budget) => mapBudget(budget, statusById.get(budget.id))));
    } catch (error) {
      setBudgetsError(error instanceof Error ? error.message : 'Failed to load budgets.');
    } finally {
      setBudgetsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => {
      if (isAuthenticated) return refreshBudgets();
      setBudgets([]);
      return undefined;
    });
  }, [isAuthenticated, refreshBudgets]);

  const persistProfile = useCallback((next: UserProfile) => {
    setProfile(next);
    void AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(next)).catch(() => {});
  }, []);

  const clearAuthenticatedState = useCallback(async () => {
    await Promise.all([
      SecureStore.deleteItemAsync('access_token').catch(() => {}),
      AsyncStorage.setItem(STORAGE_KEYS.AUTH, 'false').catch(() => {}),
      AsyncStorage.removeItem(STORAGE_KEYS.PROFILE).catch(() => {}),
    ]);
    setIsAuthenticated(false);
    setProfile(DEFAULT_PROFILE);
    setTransactions([]);
    setTransactionsLoading(false);
    setAnalyticsSummary(null);
    setAnalyticsLoading(false);
    setBudgets([]);
    setBudgetsLoading(false);
    setBudgetsError(null);
  }, []);

  useEffect(() => {
    setAuthExpiredHandler(clearAuthenticatedState);
    return () => setAuthExpiredHandler(null);
  }, [clearAuthenticatedState]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [profileRaw, token] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.PROFILE),
          SecureStore.getItemAsync('access_token'),
        ]);
        if (profileRaw && active) {
          try {
            setProfile(JSON.parse(profileRaw) as UserProfile);
          } catch {
            await AsyncStorage.removeItem(STORAGE_KEYS.PROFILE).catch(() => {});
          }
        }

        if (!token) {
          await AsyncStorage.setItem(STORAGE_KEYS.AUTH, 'false').catch(() => {});
          if (active) setIsAuthenticated(false);
          return;
        }

        try {
          const data = await getMyProfile();
          if (!active) return;
          setProfile((previous) => {
            const next = { ...previous, name: data.name, email: data.email || previous.email };
            void AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(next)).catch(() => {});
            return next;
          });
          setIsAuthenticated(true);
          void AsyncStorage.setItem(STORAGE_KEYS.AUTH, 'true').catch(() => {});
        } catch (error) {
          if (!active) return;
          if (error instanceof ApiError && error.status === 401) return;
          // Network errors and server failures do not invalidate the stored session.
          setIsAuthenticated(true);
          void AsyncStorage.setItem(STORAGE_KEYS.AUTH, 'true').catch(() => {});
        }
      } catch (error) {
        console.warn('Failed to restore the saved session:', error);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    persistProfile({ ...profile, ...updates });
  }, [persistProfile, profile]);

  const login = useCallback(async (email: string, password: string) => {
    await loginApi(email, password);
    const data = await getMyProfile();
    persistProfile({
      ...profile,
      name: data.name,
      email: data.email || email.trim(),
    });
    setIsAuthenticated(true);
    void AsyncStorage.setItem(STORAGE_KEYS.AUTH, 'true').catch(() => {});
  }, [profile, persistProfile]);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const data = await signupApi(name, email, password);
    persistProfile({
      ...profile,
      name: data.user?.name || name.trim(),
      email: data.user?.email || email.trim(),
    });
    setIsAuthenticated(true);
    void AsyncStorage.setItem(STORAGE_KEYS.AUTH, 'true').catch(() => {});
  }, [profile, persistProfile]);

  const logout = useCallback(async () => {
    await clearAuthenticatedState();
  }, [clearAuthenticatedState]);

  const { totalIncome, totalExpenses, balance, totalBudget, remainingBudget } = useMemo(() => {
    const income = transactions
      .filter((transaction) => transaction.transaction_type === 'income')
      .reduce((sum, transaction) => sum + Number(transaction.amount), 0);
    const expenses = transactions
      .filter((transaction) => transaction.transaction_type === 'expense')
      .reduce((sum, transaction) => sum + Number(transaction.amount), 0);
    const budgetSum = budgets.reduce((sum, budget) => sum + budget.limit, 0);

    return {
      totalIncome: income,
      totalExpenses: expenses,
      balance: income - expenses,
      totalBudget: budgetSum,
      remainingBudget: budgetSum - expenses,
    };
  }, [transactions, budgets]);

  const listTransactions = useCallback(async () => {
    setTransactionsLoading(true);
    try {
      const data = await listTransactionsApi();
      setTransactions(data);
    } catch (error) {
      console.log('Transaction Error:', error);
    } finally {
      setTransactionsLoading(false);
    }
  }, []);

  const fetchAnalytics = useCallback(async (period: AnalyticsPeriod) => {
    setAnalyticsLoading(true);
    try {
      const data = await getSpendingSummaryApi(period);
      setAnalyticsSummary(data);
    } catch (error) {
      console.log('Analytics Error:', error);
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  const refreshDashboard = useCallback(async (period: AnalyticsPeriod) => {
    await Promise.all([listTransactions(), fetchAnalytics(period)]);
  }, [fetchAnalytics, listTransactions]);

  const contextValue = useMemo<ExpenseContextValue>(() => ({
    transactions,
    transactionsLoading,
    analyticsSummary,
    analyticsLoading,
    budgets,
    budgetsLoading,
    budgetsError,
    profile,
    isAuthenticated,
    isLoading,
    totalIncome,
    totalExpenses,
    balance,
    totalBudget,
    remainingBudget,
    listTransactions,
    fetchAnalytics,
    refreshDashboard,
    refreshBudgets,
    updateProfile,
    login,
    signup,
    logout,
  }), [
    transactions,
    transactionsLoading,
    analyticsSummary,
    analyticsLoading,
    budgets,
    budgetsLoading,
    budgetsError,
    profile,
    isAuthenticated,
    isLoading,
    totalIncome,
    totalExpenses,
    balance,
    totalBudget,
    remainingBudget,
    listTransactions,
    fetchAnalytics,
    refreshDashboard,
    refreshBudgets,
    updateProfile,
    login,
    signup,
    logout,
  ]);

  return (
    <ExpenseContext.Provider value={contextValue}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (!context) throw new Error('useExpenses must be used within an ExpenseProvider');
  return context;
}
