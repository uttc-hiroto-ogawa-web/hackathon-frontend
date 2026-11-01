import { apiClient, authHeader } from "./client";
import type { RegisterUserPayload, User } from "../types/user";

/** Firebase認証済みユーザーに紐づくアプリ内プロフィールを取得する */
export const fetchCurrentUser = async (token: string): Promise<User> => {
  const { data } = await apiClient.get<User>("/api/users/me", {
    headers: authHeader(token),
  });
  return data;
};

/** サインアップ直後にアプリ側のユーザープロフィールを作成する */
export const registerUserProfile = async (
  payload: { displayName: string; email: string },
  token: string,
): Promise<User> => {
  const { data } = await apiClient.post<User>(
    "/api/users/sync",
    {
      name: payload.displayName, // バックエンドの syncUserRequest は name / avatar_url
    },
    { headers: authHeader(token) },
  );
  return data;
};
