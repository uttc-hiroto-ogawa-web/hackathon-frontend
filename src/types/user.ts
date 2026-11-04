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
};

/** 他ユーザーに公開される最小限の情報 */
export type PublicUser = {
  id: number;
  username: string;
  avatar_url?: string;
};

export type RegisterUserPayload = {
  username: string;
  name: string;
  furigana: string;
  age: number;
  address: string;
};
