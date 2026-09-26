import axios, { AxiosInstance } from 'axios';

export const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.REACT_APP_API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
});

/**
 * CSRF対策: バックエンドがSet-CookieしたCSRFトークンをCookieから読み出し、
 * 状態を変更するリクエストのヘッダーに付与する（Double Submit Cookieパターン）。
 */
const getCsrfTokenFromCookie = (): string | undefined => {
  const match = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : undefined;
};

apiClient.interceptors.request.use((config) => {
  const method = (config.method ?? 'get').toUpperCase();
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const csrfToken = getCsrfTokenFromCookie();
    if (csrfToken) {
      config.headers = config.headers ?? {};
      config.headers['X-CSRF-Token'] = csrfToken;
    }
  }
  return config;
});

/** Firebase IDトークンをAuthorizationヘッダーに変換するヘルパー */
export const authHeader = (token?: string): Record<string, string> =>
  token ? { Authorization: `Bearer ${token}` } : {};
