/** バックエンド /api/users/me の応答(本人のみ取得できる) */
export type User = {
  id: number;
  email: string;
  username: string;
  name: string;
  furigana: string;
  age: number;
  address: string;
  avatar_url?: string;
  created_at: string;
  /** 管理者権限(なければ空)。管理画面の表示切り替えにだけ使う(サーバーは毎回確認する) */
  admin_role?: "operator" | "viewer" | "";
};

/** 他ユーザーに公開される最小限の情報 */
export type PublicUser = {
  id: number;
  username: string;
  avatar_url?: string;
  /** 退会済みのユーザー(プロフィール画像は公開されない) */
  is_deleted?: boolean;
};

/** プロフィール更新(変更する項目だけ送る。画像は別API) */
export type UpdateProfilePayload = {
  username?: string;
  address?: string;
  age?: number;
};

export type RegisterUserPayload = {
  username: string;
  name: string;
  furigana: string;
  age: number;
  address: string;
};
