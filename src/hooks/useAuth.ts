import { useContext } from "react";
import { AuthContext, AuthContextValue } from "../contexts/AuthContext";

/**
 * Firebase認証状態はコンポーネントツリーの最上位でしか初期化できないため
 * React Contextで保持するが、コンポーネント側からは常にこのフック経由でのみ参照し、
 * props経由でユーザー情報を子コンポーネントへ渡すことはしない。
 */
export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthはAuthProviderの内側で使用してください。");
  }
  return context;
};

export default useAuth;
