import type { User } from "../types/user";

/**
 * 管理者(管理運用者・管理閲覧者)のアカウントか。
 * 管理者は、出品・購入・いいねができない(画面ではボタンなどを出さない。サーバーも毎回、権限を確認して拒否する)。
 * ここでの判定は見た目のためだけのもので、守りはサーバー側にある。
 */
export const isAdminUser = (user: Pick<User, "admin_role"> | null | undefined): boolean =>
  Boolean(user?.admin_role);
