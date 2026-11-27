/**
 * 管理画面のセッショントークン(メールの認証コードの確認後にサーバーが発行する)。
 * タブを閉じると消えるよう sessionStorage に置く(リロードしても、コードの再入力は不要)。
 * 使えない環境(プライベートモードなど)でも動くよう、メモリにも持つ。
 * このトークンだけでは何もできない(Firebaseのログインと管理者権限も、サーバーが毎回確認する)。
 */
const KEY = "flea.adminSession";
let memory: string | null = null;

export const getAdminSession = (): string | null => {
  if (memory) return memory;
  try {
    memory = window.sessionStorage.getItem(KEY);
  } catch {
    // 読めない環境: メモリだけを使う
  }
  return memory;
};

export const setAdminSession = (token: string): void => {
  memory = token;
  try {
    window.sessionStorage.setItem(KEY, token);
  } catch {
    // 書けない環境: メモリだけを使う
  }
};

export const clearAdminSession = (): void => {
  memory = null;
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // 何もしない
  }
};
