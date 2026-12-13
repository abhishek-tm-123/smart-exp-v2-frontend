import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export interface BudgetCreateRequest {
  category: string;
  amount: number;
  period_start: string;
  period_end: string;
}

export interface BudgetResponse {
  id: number;
  category: string;
  amount: number | string;
  period_start: string;
  period_end: string;
  created_at: string;
}

export interface BudgetStatusResponse extends BudgetResponse {
  spent: number | string;
  remaining: number | string;
  percentage_used: number | string;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API_URL) throw new Error('API URL is not configured.');

  const token = await SecureStore.getItemAsync('access_token');
  if (!token) throw new Error('Please sign in to view and manage budgets.');

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Bearer ${token}`,
      ...init.headers,
    },
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.detail ?? data?.message ?? 'Budget request failed.');
  }
  return data as T;
}

export function createBudgetApi(payload: BudgetCreateRequest): Promise<BudgetResponse> {
  return request<BudgetResponse>('/budgets/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function listBudgetsApi(): Promise<BudgetResponse[]> {
  return request<BudgetResponse[]>('/budgets/');
}

export function getBudgetStatusApi(): Promise<BudgetStatusResponse[]> {
  return request<BudgetStatusResponse[]>('/budgets/status');
}
