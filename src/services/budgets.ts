import { apiFetch, readApiError } from '@/services/apiClient';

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
  const response = await apiFetch(path, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });

  if (!response.ok) {
    throw await readApiError(response, 'Budget request failed.');
  }
  return response.json() as Promise<T>;
}

export function listBudgetsApi(): Promise<BudgetResponse[]> {
  return request<BudgetResponse[]>('/budgets/');
}

export function getBudgetStatusApi(): Promise<BudgetStatusResponse[]> {
  return request<BudgetStatusResponse[]>('/budgets/status');
}
