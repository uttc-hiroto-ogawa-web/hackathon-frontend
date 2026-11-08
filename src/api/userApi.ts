import { apiClient } from "./client";
import type { PublicUser, RegisterUserPayload, UpdateProfilePayload, User } from "../types/user";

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

/** 操作が続いている間、無操作タイマーを延長する */
export const sendHeartbeat = async (): Promise<void> => {
  await apiClient.post("/api/users/heartbeat");
};

export const fetchPublicProfile = async (userId: number): Promise<PublicUser> => {
  const { data } = await apiClient.get<PublicUser>(`/api/profiles/${userId}`);
  return data;
};

/** ユーザー名・住所・年齢の変更 */
export const updateMyProfile = async (payload: UpdateProfilePayload): Promise<User> => {
  const { data } = await apiClient.put<User>("/api/users/me", payload);
  return data;
};

/** プロフィール画像の登録・変更(multipart/form-data) */
export const uploadAvatar = async (file: File): Promise<User> => {
  const formData = new FormData();
  formData.append("image", file);
  const { data } = await apiClient.put<User>("/api/users/me/avatar", formData);
  return data;
};

export const deleteAvatar = async (): Promise<User> => {
  const { data } = await apiClient.delete<User>("/api/users/me/avatar");
  return data;
};

/** 退会(ログイン中の本人のアカウントのみ)。出品中の商品があると 409(HAS_ACTIVE_LISTINGS) */
export const deleteMyAccount = async (): Promise<void> => {
  await apiClient.delete("/api/users/me");
};

/** 退会済みアカウントの復旧(Firebaseでサインイン済みの状態で呼ぶ) */
export const restoreUser = async (): Promise<User> => {
  const { data } = await apiClient.post<User>("/api/users/restore");
  return data;
};
