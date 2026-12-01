import { FC, useState } from "react";
import { Button, Stack } from "smarthr-ui";
import { describeAuthError, type AuthIntent } from "../../contexts/AuthContext";
import { useAuth } from "../../hooks/useAuth";
import { t } from "../../i18n/t";

type Props = {
  // 呼び出し元のエラーメッセージ表示欄にエラーを渡すためのコールバック
  onError?: (message: string) => void;
  /** どの画面から押されたか。新規登録画面なら、登録済みのアカウントはエラーになる */
  intent?: AuthIntent;
};

/**
 * Googleでのサインイン。FirebaseのsignInWithRedirectを使うため、ボタンを押すとページが
 * 認証画面へ遷移し、完了後にこのアプリへ戻ってくる(戻った後の処理はAuthContextが行う)。
 */
export const SocialAuthButtons: FC<Props> = ({ onError, intent = "login" }) => {
  const { loginWithGoogle } = useAuth();
  const [isPending, setIsPending] = useState(false);

  const handleGoogleLogin = async () => {
    setIsPending(true);
    try {
      await loginWithGoogle(intent);
      // 成功するとここに到達する前にページ遷移が始まる
    } catch (error) {
      console.error(error);
      const message = describeAuthError(error);
      if (message) {
        onError?.(message);
      }
      setIsPending(false);
    }
  };

  return (
    <Stack gap={0.5}>
      <Button type="button" wide loading={isPending} onClick={handleGoogleLogin}>{t("Googleで続ける")}</Button>
    </Stack>
  );
};

export default SocialAuthButtons;
