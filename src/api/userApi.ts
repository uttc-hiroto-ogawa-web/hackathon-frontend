import { apiClient, authHeader } from './client';
import type { RegisterUserPayload, User } from '../types/user';

/** Firebase認証済みユーザーに紐づくアプリ内プロフィールを取得する */
export const fetchCurrentUser = async (token: string): Promise<User> => {

  //後で直す
  console.log("fetchCurrentUser token exists:", !!token);

  const headers = authHeader(token);
  console.log(
    "Authorization header configured:",
    !!headers.Authorization,
  );

  const { data } = await apiClient.get<User>("/api/users/me", {
    headers,
  });
  return data;
};

/** サインアップ直後にアプリ側のユーザープロフィールを作成する */
export const registerUserProfile = async (
  payload: RegisterUserPayload,
): Promise<User> => {
  const { data } = await apiClient.post<User>('/api/users', payload);
  return data;
};
