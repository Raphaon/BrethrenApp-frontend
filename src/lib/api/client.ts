import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { enqueueSnackbar } from 'notistack';
import * as Sentry from '@sentry/nextjs';
import { ApiError } from '@/types/api.types';
import { useAuthStore } from '@/store/authStore';

function getRuntimeApiUrl(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  const runtimeConfig = (window as Window & {
    __BRETHREN_CONFIG__?: { apiUrl?: string };
  }).__BRETHREN_CONFIG__;
  return runtimeConfig?.apiUrl;
}

const api = axios.create({
  baseURL: getRuntimeApiUrl() ?? process.env.NEXT_PUBLIC_API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token!)));
  failedQueue = [];
}

function isAuthEndpoint(url?: string): boolean {
  if (!url) return false;
  return [
    '/auth/login',
    '/auth/refresh',
    '/auth/forgot-password',
    '/auth/reset-password',
    '/auth/verify-email',
  ].some((path) => url.includes(path));
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== 'undefined') {
    const token = useAuthStore.getState().accessToken as string | null;
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (!error.response) {
      enqueueSnackbar('Erreur réseau — vérifiez votre connexion', { variant: 'error' });
      return Promise.reject(error);
    }

    const { status, data } = error.response;
    const code = data?.code;
    const requestUrl = originalRequest.url ?? '';
    const authRequest = isAuthEndpoint(requestUrl);

    if (status === 401) {
      if (authRequest) {
        return Promise.reject(error);
      }

      if (originalRequest._retry) {
        if (typeof window !== 'undefined') {
          useAuthStore.getState().clearAuth();
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(api(originalRequest));
            },
            reject,
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'same-origin', cache: 'no-store' });
        if (!res.ok) throw new Error('refresh failed');
        const { accessToken } = await res.json() as { accessToken: string };
        useAuthStore.getState().setAccessToken(accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        useAuthStore.getState().clearAuth();
        if (typeof window !== 'undefined') window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (status === 403) {
      if (authRequest) return Promise.reject(error);

      enqueueSnackbar(
        code === 'SCOPE_DENIED'
          ? 'Accès refusé : cette donnée est en dehors de votre périmètre.'
          : data?.message ?? 'Vous n’avez pas les droits nécessaires pour cette action.',
        { variant: 'warning' },
      );
    }

    if (status === 409) {
      enqueueSnackbar(data?.message ?? 'Conflit — cette ressource existe déjà', {
        variant: 'error',
      });
    }

    if (status === 429) {
      enqueueSnackbar('Trop de tentatives — réessayez dans quelques minutes', {
        variant: 'warning',
      });
    }

    if (status === 503) {
      enqueueSnackbar('Timeout serveur — réessayez plus tard', { variant: 'error' });
    }

    // ── Capture Sentry pour les erreurs 5xx (bugs serveur) ─────────────────
    if (status >= 500) {
      Sentry.captureException(error, {
        extra: {
          url:        originalRequest.url,
          method:     originalRequest.method,
          statusCode: status,
          apiCode:    code,
          apiMessage: data?.message,
          requestId:  error.response?.headers?.['x-request-id'],
        },
        tags: {
          layer:      'api',
          statusCode: String(status),
        },
      });
    }

    return Promise.reject(error);
  }
);

export default api;
