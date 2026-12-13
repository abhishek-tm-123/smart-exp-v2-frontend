import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { loginApi, signupApi , getMyProfile } from '@/services/auth';

import * as SecureStore from 'expo-secure-store';

import { getSpendingSummaryApi, SpendingSummary } from '@/services/analytics';
import { listTransactionsApi } from '@/services/transactions';
import {
  BudgetCreateRequest,
  BudgetResponse,
  BudgetStatusResponse,
  createBudgetApi,
  getBudgetStatusApi,
  listBudgetsApi,
} from '@/services/budgets';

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
  transaction_date: string; // ISO string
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

interface ExpenseContextValue {
  transactions: Transaction[];
  transactionsLoading: boolean;
  analyticsSummary:SpendingSummary | null;
  analyticsLoading:boolean;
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
  listTransactions:()=>void;
  fetchAnalytics: (period:'Daily'|'Weekly'|'Monthly'|'Yearly')=>void;
  //addTransaction: (tx: Omit<Transaction, 'id' | 'date'>) => void;
  //deleteTransaction: (id: string) => void;
  refreshDashboard:(period:'Daily'|'Weekly'|'Monthly'|'Yearly')=>void;
  refreshBudgets: () => Promise<void>;
  addBudget: (category: Category, limit: number) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => void;
  login: (email: string,password:string) => Promise<void>;
  signup: (name: string, email: string,password: string) => Promise<void>;
  logout: () => void;
}

const STORAGE_KEYS = {
  TRANSACTIONS: '@smartexp_transactions_v1',
  PROFILE: '@smartexp_profile_v1',
  AUTH: '@smartexp_auth_v1',
};

// Sample data: Income ₹30,000, Expenses ₹8,500, Total Budget ₹16,000
// const SAMPLE_TRANSACTIONS: Transaction[] = [
//   {
//     id: 'tx-income-1',
//     title: 'Monthly Salary (Sample)',
//     amount: 30000,
//     category: 'Bills',
//     type: 'income',
//     date: new Date(now - 10 * dayMs).toISOString(),
//   },
//   {
//     id: 'tx-1',
//     title: 'Dinner at Spice Villa',
//     amount: 1450,
//     category: 'Food',
//     type: 'expense',
//     date: new Date(now - 1 * dayMs).toISOString(),
//   },
//   {
//     id: 'tx-2',
//     title: 'Metro & Cab Ride',
//     amount: 850,
//     category: 'Travel',
//     type: 'expense',
//     date: new Date(now - 2 * dayMs).toISOString(),
//   },
//   {
//     id: 'tx-3',
//     title: 'Sneakers & Apparel',
//     amount: 2600,
//     category: 'Shopping',
//     type: 'expense',
//     date: new Date(now - 3 * dayMs).toISOString(),
//   },
//   {
//     id: 'tx-4',
//     title: 'Movie & Popcorn',
//     amount: 900,
//     category: 'Entertainment',
//     type: 'expense',
//     date: new Date(now - 4 * dayMs).toISOString(),
//   },
//   {
//     id: 'tx-5',
//     title: 'Mobile Data Plan',
//     amount: 599,
//     category: 'Recharge',
//     type: 'expense',
//     date: new Date(now - 5 * dayMs).toISOString(),
//   },
//   {
//     id: 'tx-6',
//     title: 'Electricity Bill',
//     amount: 1401,
//     category: 'Bills',
//     type: 'expense',
//     date: new Date(now - 6 * dayMs).toISOString(),
//   },
//   {
//     id: 'tx-7',
//     title: 'Coffee & Snacks',
//     amount: 700,
//     category: 'Food',
//     type: 'expense',
//     date: new Date(now - 7 * dayMs).toISOString(),
//   },
// ];

const DEFAULT_PROFILE: UserProfile = {
  name: 'Abhishek',
  email: 'abhishek@smartexp.ai',
  currency: 'INR (₹)',
  notificationsEnabled: true,
};

const ExpenseContext = createContext<ExpenseContextValue | undefined>(undefined);

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<BudgetItem[]>([]);
  const [budgetsLoading, setBudgetsLoading] = useState(false);
  const [budgetsError, setBudgetsError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [analyticsSummary,setAnalyticsSummary] = useState<SpendingSummary | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [transactionsLoading, setTransactionsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [txRaw, profileRaw, authRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS),
          AsyncStorage.getItem(STORAGE_KEYS.PROFILE),
          AsyncStorage.getItem(STORAGE_KEYS.AUTH),
        ]);
        if (txRaw) setTransactions(JSON.parse(txRaw));
        if (profileRaw) setProfile(JSON.parse(profileRaw));
        if (authRaw === 'true') setIsAuthenticated(true);
      } catch (e) {
        console.warn('Failed to load state from AsyncStorage:', e);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const mapBudget = (budget: BudgetResponse, status?: BudgetStatusResponse): BudgetItem => ({
    id: budget.id,
    category: budget.category as Category,
    limit: Number(budget.amount),
    period_start: budget.period_start,
    period_end: budget.period_end,
    created_at: budget.created_at,
    spent: Number(status?.spent ?? 0),
    remaining: Number(status?.remaining ?? budget.amount),
    percentage_used: Number(status?.percentage_used ?? 0),
  });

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

  // const persistTransactions = (next: Transaction[]) => {
  //   setTransactions(next);
  //   AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(next)).catch(() => {});
  // };

  const persistProfile = (next: UserProfile) => {
    setProfile(next);
    AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(next)).catch(() => {});
  };

  // const addTransaction = (tx: Omit<Transaction, 'id' | 'date'>) => {
  //   const newTx: Transaction = {
  //     ...tx,
  //     id: `tx-${Date.now()}`,
  //     date: new Date().toISOString(),
  //   };
  //   persistTransactions([newTx, ...transactions]);
  // };

  // const deleteTransaction = (id: string) => {
  //   persistTransactions(transactions.filter((t) => t.id !== id));
  // };

  const addBudget = async (category: Category, limit: number) => {
    const today = new Date();
    const formatDate = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    const period_start = formatDate(new Date(today.getFullYear(), today.getMonth(), 1));
    const period_end = formatDate(new Date(today.getFullYear(), today.getMonth() + 1, 0));
    const payload: BudgetCreateRequest = { category, amount: limit, period_start, period_end };
    setBudgetsError(null);
    try {
      await createBudgetApi(payload);
      await refreshBudgets();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create budget.';
      setBudgetsError(message);
      throw error;
    }
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    persistProfile({ ...profile, ...updates });
  };

  const login = async (email:string,passowrd:string) => {
    await loginApi(email,passowrd)

    const data = await getMyProfile()
    
    persistProfile(
      {
        ...profile,
        name: data.name ,
        email: data.email || email.trim(),
      }
    )

    setIsAuthenticated(true);
    AsyncStorage.setItem(STORAGE_KEYS.AUTH, 'true').catch(() => {});
  };

  const signup = async (name: string, email: string,password:string) => {
    const data = await signupApi(name,email,password)
    persistProfile({
      ...profile,
      name: data.user?.name || name.trim(),
      email: data.user?.email || email.trim(),
    });
    setIsAuthenticated(true);
    AsyncStorage.setItem(STORAGE_KEYS.AUTH, 'true').catch(() => {});
  };

  const logout = async () => {
    setIsAuthenticated(false);
    await SecureStore.deleteItemAsync('access_token');
    AsyncStorage.setItem(STORAGE_KEYS.AUTH, 'false').catch(() => {});
  };

  const { totalIncome, totalExpenses, balance, totalBudget, remainingBudget } = useMemo(() => {
    const income = transactions
      .filter((t) => t.transaction_type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const expenses = transactions
      .filter((t) => t.transaction_type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const budgetSum = budgets.reduce((sum, b) => sum + b.limit, 0);
    return {
      totalIncome: income,
      totalExpenses: expenses,
      balance: income - expenses,
      totalBudget: budgetSum,
      remainingBudget: budgetSum - expenses,
    };
  }, [transactions, budgets]);

  //list transactions

  const listTransactions = async()=>{
    setTransactionsLoading(true);
    
    try{

      
      
      const token = await SecureStore.getItemAsync('access_token')

      if (!token) {
      setTransactions([]);
      return;
      }

      const data = await  listTransactionsApi(token)
      setTransactions(data)
    } catch (error){
      console.log('Analytics Error:', error);
    } finally {
    setTransactionsLoading(false);
    }

    

  }

  

  // Analytics logic

  const fetchAnalytics = async (period:'Daily'|'Weekly'|'Monthly'|'Yearly') => {
    

    
    try{
      setAnalyticsLoading(true);

      const token = await SecureStore.getItemAsync('access_token');

      if (!token) return ;

      const data = await getSpendingSummaryApi(period,token);
      setAnalyticsSummary(data)
    }catch (error) {
    console.log('Analytics Error:', error);
    }finally{
      setAnalyticsLoading(false)
    }

  };

  const refreshDashboard = async (
  period: 'Daily' | 'Weekly' | 'Monthly' | 'Yearly'
    ) => {
      await Promise.all([
        listTransactions(),
        fetchAnalytics(period),
      ]);
  };

  return (
    <ExpenseContext.Provider
      value={{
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
        //addTransaction,
        //deleteTransaction,
        refreshDashboard,
        refreshBudgets,
        addBudget,
        updateProfile,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return ctx;
}
