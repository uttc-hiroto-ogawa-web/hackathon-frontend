import axios, { AxiosInstance } from "axios";
import { firebaseAuth } from "../firebase";

/** 末尾の / を除いたバックエンドのベースURL */
export const apiBaseUrl = (process.env.REACT_APP_API_BASE_URL ?? "").replace(
  /\/+$/,
  "",
);

export const apiClient: AxiosInstance = axios.create({
  baseURL: apiBaseUrl,
  timeout: 20000,
  // 認証はCookieではなくAuthorizationヘッダ(Firebase IDトークン)で行う。
  // Cookieに依存しないため、CSRFトークンは不要。
  withCredentials: false,
});

// すべてのリクエストに、現在ログイン中ユーザーの最新のIDトークンを付与する。
// getIdToken() は期限が近いときだけ自動で更新される。
apiClient.interceptors.request.use(async (config) => {
  const user = firebaseAuth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

// サーバーが「無操作が続いたため失効」(401 / SESSION_TIMEOUT)と返したら、AuthContextへ通知する。
let sessionTimeoutHandler: (() => void) | null = null;

export const setSessionTimeoutHandler = (handler: (() => void) | null): void => {
  sessionTimeoutHandler = handler;
};

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (getApiErrorCode(error) === "SESSION_TIMEOUT") {
      sessionTimeoutHandler?.();
    }
    return Promise.reject(error);
  },
);

type ApiErrorBody = { error?: string; code?: string; field?: string };

const errorBody = (error: unknown): ApiErrorBody | undefined => {
  if (axios.isAxiosError(error)) {
    return error.response?.data as ApiErrorBody | undefined;
  }
  return undefined;
};

/** バックエンドの code(USER_NOT_REGISTERED / SESSION_TIMEOUT / VALIDATION_ERROR など) */
export const getApiErrorCode = (error: unknown): string | undefined =>
  errorBody(error)?.code;

/** バリデーションエラーのとき、不正だった項目名 */
export const getApiErrorField = (error: unknown): string | undefined =>
  errorBody(error)?.field;

export const getApiErrorStatus = (error: unknown): number | undefined =>
  axios.isAxiosError(error) ? error.response?.status : undefined;

/** 画面に出せるエラーメッセージ。サーバーが日本語メッセージを返していればそれを優先する */
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "サーバーに接続できません。ネットワークとAPIのURL設定をご確認ください。";
    }
    const body = errorBody(error);
    // 日本語を含むメッセージは、ユーザー向けに書かれたもの
    if (body?.error && /[぀-ヿ一-鿿]/.test(body.error)) {
      return body.error;
    }
  }
  return fallback;
};

/** "/api/products/1/image" のような相対パスをAPIサーバーの絶対URLにする */
export const resolveImageUrl = (path: string | undefined | null): string => {
  if (!path) return "";
  if (/^https?:\/\//.test(path)) return path;
  return `${apiBaseUrl}${path}`;
};
