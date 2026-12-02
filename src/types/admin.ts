/** 管理者の権限。管理運用者は全操作、管理閲覧者は閲覧のみ。 */
export type AdminRole = "operator" | "viewer";

export const ADMIN_ROLE_LABEL: Record<AdminRole, string> = {
  operator: "管理運用者",
  viewer: "管理閲覧者",
};

export type UserStatus = "active" | "suspended" | "withdrawn";

export const USER_STATUS_LABEL: Record<UserStatus, string> = {
  active: "利用中",
  suspended: "停止中",
  withdrawn: "退会済み",
};

export type AdminUserRow = {
  id: number;
  username: string;
  email: string;
  name: string;
  status: UserStatus;
  role: AdminRole | "";
  created_at: string;
  last_login_at: string | null;
  last_active_at: string | null;
};

export type AdminUserStats = {
  listings: number;
  on_sale: number;
  sold: number;
  purchases: number;
  messages_sent: number;
  messages_received: number;
  likes: number;
};

export type AdminUserDetail = {
  id: number;
  username: string;
  email: string;
  name: string;
  furigana: string;
  age: number;
  address: string;
  avatar_url: string;
  status: UserStatus;
  role: AdminRole | "";
  created_at: string;
  last_login_at: string | null;
  last_active_at: string | null;
  stats: AdminUserStats;
};

export type AdminUserSearchParams = {
  keyword: string;
  exclude: string;
  /** 利用ステータス(複数選択) */
  status: UserStatus[];
  from: string;
  to: string;
  sort: "created_at" | "username" | "last_login_at";
  order: "asc" | "desc";
};

export const emptyUserSearch: AdminUserSearchParams = {
  keyword: "",
  exclude: "",
  status: [],
  from: "",
  to: "",
  sort: "created_at",
  order: "desc",
};

/** 活動のカテゴリ(バックエンドの許可リストと一致させる) */
export type ActivityCategory =
  | "auth"
  | "account"
  | "listing"
  | "purchase"
  | "like"
  | "message"
  | "ai"
  | "admin"
  | "security"
  | "other";

export const ACTIVITY_CATEGORIES: { value: ActivityCategory; label: string; icon: string }[] = [
  { value: "auth", label: "ログイン・認証", icon: "🔑" },
  { value: "account", label: "アカウント", icon: "👤" },
  { value: "listing", label: "出品・商品", icon: "🏷️" },
  { value: "purchase", label: "購入・売却", icon: "🛒" },
  { value: "like", label: "いいね", icon: "❤️" },
  { value: "message", label: "メッセージ", icon: "✉️" },
  { value: "ai", label: "AI機能", icon: "🤖" },
  { value: "admin", label: "管理操作", icon: "🛠️" },
  { value: "security", label: "セキュリティ", icon: "🚨" },
  { value: "other", label: "その他", icon: "📄" },
];

export type ActivityRow = {
  /** 例: "audit:123" "purchase:5" "message:9" */
  id: string;
  at: string;
  user_id: number | null;
  username: string;
  category: ActivityCategory;
  summary: string;
  action: string;
  status: number;
  ip: string;
  user_agent: string;
  detail: string;
  type: "http" | "admin" | "anomaly" | "quota" | "purchase" | "sale" | "message";
  /** 1つの行に2つのステータスを見せるときの、2つ目(メッセージの送信: 保存されたメッセージの記録の200)。0なら無し */
  extra_status?: number;
};

export type ActivitySearchParams = {
  keyword: string;
  exclude: string;
  category: ActivityCategory | "";
  username: string;
  from: string;
  to: string;
  sort: "time" | "category" | "user";
  order: "asc" | "desc";
};

export const emptyActivitySearch: ActivitySearchParams = {
  keyword: "",
  exclude: "",
  category: "",
  username: "",
  from: "",
  to: "",
  sort: "time",
  order: "desc",
};

export type AdminEntry = {
  user_id: number;
  username: string;
  email: string;
  role: AdminRole;
  created_at: string;
};

export type RoleChange = { user_id: number; role: AdminRole | "" };

export type UserChange = {
  status?: UserStatus;
  send_password_reset?: boolean;
  reason: string;
};

export type UserChangeResult = { status: UserStatus; password_reset_queued: boolean };

export type RevealedMessage = {
  id: number;
  sender_id: number;
  receiver_id: number;
  product_id?: number;
  content: string;
  created_at: string;
};

export type AdminNotice = {
  id: number;
  title: string;
  body: string;
  target_type: "all" | "user";
  target_user_id?: number;
  target_username: string;
  created_by: number;
  created_by_name: string;
  send_email: boolean;
  created_at: string;
  read_count: number;
};

export type SendNoticePayload = {
  title: string;
  body: string;
  target: "all" | "user";
  user_id?: number;
  send_email: boolean;
};

export type MaintenanceState = { enabled: boolean; message: string };

/** 利用者向け: 運営からのお知らせ */
export type UserNotice = {
  id: number;
  title: string;
  body: string;
  created_at: string;
  is_read: boolean;
};

export type PagedResult<T> = { items: T[]; total: number; page: number; limit: number };

// ---- 翻訳設定(Phase 15) ----
export type TranslationKind = "term" | "keep" | "hidden" | "instruction";

export type TranslationRuleInput = {
  kind: TranslationKind;
  lang: string;
  source: string;
  target: string;
};

export type TranslationRuleRow = TranslationRuleInput & { id: number };

export type ManualTranslationRow = {
  id: number;
  scope: string;
  lang: string;
  source_text: string;
  translated_text: string;
  updated_at: string;
};

export type TranslationSyncStatus = {
  applicable: boolean;
  ok: boolean;
  synced_at?: string;
  terms: Record<string, number>;
  instructions: Record<string, number>;
  style_skipped: boolean;
  errors?: string[];
};

export type TranslationOverview = {
  enabled: boolean;
  style_enabled: boolean;
  rules_version: number;
  rules: TranslationRuleRow[];
  pages: string[];
  manual: ManualTranslationRow[];
  manual_total: number;
  sync: TranslationSyncStatus;
  languages: { code: string; label: string }[];
};

export type ManualTranslationInput = {
  scope: string;
  lang: string;
  source_text: string;
  translated_text: string;
};
