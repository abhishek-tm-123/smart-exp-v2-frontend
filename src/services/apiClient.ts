import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type AuthExpiredHandler = () => void | Promise<void>;
let authExpiredHandler: AuthExpiredHandler | null = null;
let authExpiryPromise: Promise<void> | null = null;

export function setAuthExpiredHandler(handler: AuthExpiredHandler | null) {
  authExpiredHandler = handler;
}

export function resetAuthExpiryHandler() {
  authExpiryPromise = null;
}

async function handleUnauthorized() {
  if (authExpiryPromise) return authExpiryPromise;

  authExpiryPromise = (async () => {
    await SecureStore.deleteItemAsync('access_token').catch(() => {});
    await authExpiredHandler?.();
  })();

  return authExpiryPromise;
}

export async function apiFetch(
  path: string,
  init: RequestInit = {},
  authenticated = true,
): Promise<Response> {
  if (!API_URL) throw new Error('API URL is not configured.');

  const headers = new Headers(init.headers);
  if (authenticated) {
    const token = await SecureStore.getItemAsync('access_token');
    if (!token) {
      await handleUnauthorized();
      throw new ApiError(401, 'Please sign in to continue.');
    }
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (authenticated && response.status === 401) await handleUnauthorized();
  return response;
}

export async function readApiError(response: Response, fallback: string) {
  const data = await response.json().catch(() => null);
  const message = typeof data?.detail === 'string'
    ? data.detail
    : typeof data?.message === 'string'
      ? data.message
      : fallback;
  return new ApiError(response.status, message);
}
