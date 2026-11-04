import { apiClient } from "./client";
import type { PublicUser, RegisterUserPayload, User } from "../types/user";

/** サインイン直後に1回呼ぶ。最終ログイン時刻を更新し、未登録なら 404(USER_NOT_REGISTERED) */
export const loginUser = async (): Promise<User> => {
  const { data } = await apiClient.post<User>("/api/users/login");
  return data;
};

/** 既存セッションでのプロフィール取得(再読み込み時)。無操作超過なら 401(SESSION_TIMEOUT) */
export const fetchMe = async (): Promise<User> => {
  const { data } = await apiClient.get<User>("/api/users/me");
  return data;
};

/** 新規登録(Firebaseでサインイン済みの状態で呼ぶ) */
export const registerUser = async (payload: RegisterUserPayload): Promise<User> => {
  const { data } = await apiClient.post<User>("/api/users/register", payload);
  return data;
};

/** メールアドレスが未登録かどうか */
export const checkEmailAvailable = async (email: string): Promise<boolean> => {
  const { data } = await apiClient.get<{ available: boolean }>(
    "/api/users/check-email",
    { params: { email } },
  );
  return data.available;
};

/** 操作が続いている間、無操作タイマーを延長する */
export const sendHeartbeat = async (): Promise<void> => {
  await apiClient.post("/api/users/heartbeat");
};

export const fetchPublicProfile = async (userId: number): Promise<PublicUser> => {
  const { data } = await apiClient.get<PublicUser>(`/api/profiles/${userId}`);
  return data;
};
