import axios, { AxiosInstance } from "axios";
import { firebaseAuth } from "../firebase";
import { clearAdminSession, getAdminSession } from "./adminSession";
import { t } from "../i18n/t";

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
  // 管理画面のAPIには、メール認証済みのセッションも付ける(他のAPIには付けない)
  if ((config.url ?? "").startsWith("/api/admin/")) {
    const session = getAdminSession();
    if (session) config.headers.set("X-Admin-Session", session);
  }
  return config;
});

// サーバーが「無操作が続いたため失効」(401 / SESSION_TIMEOUT)と返したら、AuthContextへ通知する。
let sessionTimeoutHandler: (() => void) | null = null;

export const setSessionTimeoutHandler = (handler: (() => void) | null): void => {
  sessionTimeoutHandler = handler;
};

// 管理画面のメール認証が必要(401 / ADMIN_MFA_REQUIRED: 未認証・無操作で失効・権限の変更など)を、管理画面へ通知する。
let adminMfaHandler: (() => void) | null = null;

export const setAdminMfaHandler = (handler: (() => void) | null): void => {
  adminMfaHandler = handler;
};

export const CODE_ADMIN_MFA_REQUIRED = "ADMIN_MFA_REQUIRED";
/** 重要な操作の直前に、パスワードの再入力(再ログイン)が必要なときのコード */
export const CODE_REAUTH_REQUIRED = "REAUTH_REQUIRED";

// メンテナンスモード(503 / MAINTENANCE_MODE)を、Appのメンテナンス画面へ通知する。
let maintenanceHandler: (() => void) | null = null;

export const setMaintenanceHandler = (handler: (() => void) | null): void => {
  maintenanceHandler = handler;
};

export const CODE_MAINTENANCE_MODE = "MAINTENANCE_MODE";

// サイト全体の503(アクセス集中など)を、App(503画面)へ通知する。
let serviceUnavailableHandler: (() => void) | null = null;

export const setServiceUnavailableHandler = (handler: (() => void) | null): void => {
  serviceUnavailableHandler = handler;
};

/** 機能だけの503(AI・価格分布・動画・審査など)には、バックエンドが必ず code を付ける。 */
export const CODE_SERVICE_OVERLOADED = "SERVICE_OVERLOADED";

/**
 * サイト全体の障害・混雑としての503か。
 * - バックエンドが混雑で断ったとき(code: SERVICE_OVERLOADED)
 * - Cloud Runやその手前の基盤が返した503(アプリのJSONではない=codeが無い)
 * 「商品情報の取得失敗」のような機能ごとの503(codeあり: PRICE_UNAVAILABLE など)は含めない。
 */
export const isSiteWideUnavailable = (error: unknown): boolean => {
  if (!axios.isAxiosError(error) || error.response?.status !== 503) return false;
  const code = getApiErrorCode(error);
  return code === undefined || code === CODE_SERVICE_OVERLOADED;
};

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (getApiErrorCode(error) === "SESSION_TIMEOUT") {
      sessionTimeoutHandler?.();
    }
    if (getApiErrorCode(error) === CODE_ADMIN_MFA_REQUIRED) {
      clearAdminSession();
      adminMfaHandler?.();
    }
    if (getApiErrorCode(error) === CODE_MAINTENANCE_MODE) {
      maintenanceHandler?.();
    }
    if (isSiteWideUnavailable(error)) {
      serviceUnavailableHandler?.();
    }
    return Promise.reject(error);
  },
);

/** 重要な操作の直前のパスワードの再入力を、ユーザーがキャンセルしたことを表す(操作は実行されていない) */
export class ReauthCancelledError extends Error {
  constructor() {
    super("reauth cancelled");
    this.name = "ReauthCancelledError";
  }
}

type ApiErrorBody = { error?: string; code?: string; field?: string };

const errorBody = (error: unknown): ApiErrorBody | undefined => {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    // JSONのオブジェクトだけを扱う(HTMLなどの文字列を返す基盤のエラーは「本文なし」とみなす)
    return typeof data === "object" && data !== null ? (data as ApiErrorBody) : undefined;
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
  if (error instanceof ReauthCancelledError) {
    return "パスワードの再入力がキャンセルされたため、操作は実行されていません。";
  }
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return t("サーバーに接続できません。ネットワークとAPIのURL設定をご確認ください。");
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
