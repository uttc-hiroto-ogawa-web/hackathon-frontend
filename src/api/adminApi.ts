import { apiClient } from "./client";
import { clearAdminSession, setAdminSession } from "./adminSession";
import type {
  ActivityRow,
  ActivitySearchParams,
  AdminEntry,
  AdminNotice,
  AdminRole,
  AdminUserDetail,
  AdminUserRow,
  AdminUserSearchParams,
  MaintenanceState,
  ManualTranslationInput,
  PagedResult,
  RevealedMessage,
  RoleChange,
  SendNoticePayload,
  TranslationOverview,
  TranslationRuleInput,
  UserChange,
  UserChangeResult,
  UserNotice,
} from "../types/admin";

/** 空の項目は送らない(キーワードだけ・カテゴリだけでも検索できる) */
const compact = (obj: Record<string, string | undefined>): Record<string, string> => {
  const out: Record<string, string> = {};
  Object.entries(obj).forEach(([k, v]) => {
    if (v !== undefined && v.trim() !== "") out[k] = v.trim();
  });
  return out;
};

const normalize = <T>(data: Partial<PagedResult<T>>, page: number, limit: number): PagedResult<T> => ({
  items: data.items ?? [],
  total: data.total ?? 0,
  page: data.page ?? page,
  limit: data.limit ?? limit,
});

export type AdminMe = {
  user_id: number;
  role: AdminRole;
  /** メールの認証コードの確認が済んでいるか(済んでいなければ、管理画面のAPIは使えない) */
  mfa_verified: boolean;
  /** コードの送り先(一部を伏せたメールアドレス) */
  masked_email: string;
  session_expires_at?: string | null;
  /** 重要な操作の前に求めるパスワード再入力の有効期間(分) */
  reauth_minutes: number;
};

export const fetchAdminMe = async (): Promise<AdminMe> => {
  const { data } = await apiClient.get<AdminMe>("/api/admin/me");
  return data;
};

export type SendCodeResult = { masked_email: string; expires_in_sec: number; cooldown_in_sec: number };

/** 登録のメールアドレスに、認証コードを送る */
export const sendAdminCode = async (): Promise<SendCodeResult> => {
  const { data } = await apiClient.post<SendCodeResult>("/api/admin/mfa/send");
  return data;
};

/** 認証コードを確認し、管理画面のセッションを開始する */
export const verifyAdminCode = async (code: string): Promise<void> => {
  const { data } = await apiClient.post<{ token: string }>("/api/admin/mfa/verify", { code });
  setAdminSession(data.token);
};

export const adminLogout = async (): Promise<void> => {
  try {
    await apiClient.post("/api/admin/mfa/logout");
  } finally {
    clearAdminSession();
  }
};

export const searchAdminUsers = async (
  p: AdminUserSearchParams,
  page: number,
  limit = 20,
): Promise<PagedResult<AdminUserRow>> => {
  const { data } = await apiClient.get<Partial<PagedResult<AdminUserRow>>>("/api/admin/users", {
    params: {
      ...compact({
        keyword: p.keyword,
        exclude: p.exclude,
        status: p.status.join(","),
        from: p.from,
        to: p.to,
        sort: p.sort,
        order: p.order,
      }),
      page,
      limit,
    },
  });
  return normalize(data, page, limit);
};

export const fetchAdminUser = async (id: number): Promise<AdminUserDetail> => {
  const { data } = await apiClient.get<AdminUserDetail>(`/api/admin/users/${id}`);
  return data;
};

export const updateAdminUser = async (id: number, change: UserChange): Promise<UserChangeResult> => {
  const { data } = await apiClient.patch<UserChangeResult>(`/api/admin/users/${id}`, change);
  return data;
};

const activityParams = (p: ActivitySearchParams, userScoped: boolean) =>
  compact({
    keyword: p.keyword,
    exclude: p.exclude,
    category: p.category,
    username: userScoped ? "" : p.username,
    from: p.from,
    to: p.to,
    sort: p.sort,
    order: p.order,
  });

/** userId を渡すと、そのユーザーの利用履歴。渡さないと、全体の操作ログ。 */
export const searchActivities = async (
  p: ActivitySearchParams,
  page: number,
  userId?: number,
  limit = 20,
): Promise<PagedResult<ActivityRow>> => {
  const url = userId === undefined ? "/api/admin/logs" : `/api/admin/users/${userId}/activities`;
  const { data } = await apiClient.get<Partial<PagedResult<ActivityRow>>>(url, {
    params: { ...activityParams(p, userId !== undefined), page, limit },
  });
  return normalize(data, page, limit);
};

export const revealMessage = async (
  userId: number,
  messageId: number,
  reason: string,
): Promise<RevealedMessage> => {
  const { data } = await apiClient.post<RevealedMessage>(
    `/api/admin/users/${userId}/messages/${messageId}/reveal`,
    { reason },
  );
  return data;
};

export const fetchAdmins = async (): Promise<AdminEntry[]> => {
  const { data } = await apiClient.get<{ items: AdminEntry[] }>("/api/admin/admins");
  return data.items ?? [];
};

export const saveAdminRoles = async (changes: RoleChange[]): Promise<void> => {
  await apiClient.put("/api/admin/admins", { changes });
};

export const fetchAdminNotices = async (page: number, limit = 20): Promise<PagedResult<AdminNotice>> => {
  const { data } = await apiClient.get<Partial<PagedResult<AdminNotice>>>("/api/admin/notices", {
    params: { page, limit },
  });
  return normalize(data, page, limit);
};

export const sendNotice = async (
  payload: SendNoticePayload,
): Promise<{ notice_id: number; emails_queued: number }> => {
  const { data } = await apiClient.post<{ notice_id: number; emails_queued: number }>(
    "/api/admin/notices",
    payload,
  );
  return data;
};

export const fetchAdminMaintenance = async (): Promise<MaintenanceState> => {
  const { data } = await apiClient.get<MaintenanceState>("/api/admin/maintenance");
  return data;
};

export const saveMaintenance = async (state: MaintenanceState): Promise<MaintenanceState> => {
  const { data } = await apiClient.put<MaintenanceState>("/api/admin/maintenance", state);
  return data;
};

/** 未ログインでも確認できる、メンテナンス中かどうか */
export const fetchPublicMaintenance = async (): Promise<MaintenanceState> => {
  const { data } = await apiClient.get<MaintenanceState>("/api/maintenance", { timeout: 8000 });
  return data;
};

// ---- 利用者向け: 運営からのお知らせ ----
export const fetchMyNotices = async (page = 1, limit = 20): Promise<PagedResult<UserNotice>> => {
  const { data } = await apiClient.get<Partial<PagedResult<UserNotice>>>("/api/me/notices", {
    params: { page, limit },
  });
  return normalize(data, page, limit);
};

export const markNoticeRead = async (id: number): Promise<void> => {
  await apiClient.post(`/api/me/notices/${id}/read`);
};

export const markAllNoticesRead = async (): Promise<void> => {
  await apiClient.post("/api/me/notices/read");
};

// ---- 翻訳設定(Phase 15) ----
export const fetchTranslation = async (): Promise<TranslationOverview> => {
  const { data } = await apiClient.get<TranslationOverview>("/api/admin/translation");
  return data;
};

export const saveTranslationRules = async (rules: TranslationRuleInput[]): Promise<TranslationOverview> => {
  const { data } = await apiClient.put<TranslationOverview>("/api/admin/translation/rules", { rules });
  return data;
};

export const saveTranslationPages = async (pages: string[]): Promise<TranslationOverview> => {
  const { data } = await apiClient.put<TranslationOverview>("/api/admin/translation/pages", { pages });
  return data;
};

export const saveManualTranslation = async (input: ManualTranslationInput): Promise<TranslationOverview> => {
  const { data } = await apiClient.post<TranslationOverview>("/api/admin/translation/manual", input);
  return data;
};

export const deleteManualTranslation = async (id: number): Promise<TranslationOverview> => {
  const { data } = await apiClient.delete<TranslationOverview>(`/api/admin/translation/manual/${id}`);
  return data;
};

export const resyncTranslation = async (): Promise<TranslationOverview> => {
  const { data } = await apiClient.post<TranslationOverview>("/api/admin/translation/sync");
  return data;
};
