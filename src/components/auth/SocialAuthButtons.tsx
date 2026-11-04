import { FC, useState } from "react";
import { Button, Stack } from "smarthr-ui";
import { describeAuthError } from "../../contexts/AuthContext";
import { useAuth } from "../../hooks/useAuth";

type SocialProvider = "google" | "apple";

type Props = {
  // 呼び出し元のエラーメッセージ表示欄にエラーを渡すためのコールバック
  onError?: (message: string) => void;
};

/**
 * GoogleやAppleでのサインイン。FirebaseのsignInWithRedirectを使うため、ボタンを押すとページが
 * 認証画面へ遷移し、完了後にこのアプリへ戻ってくる(戻った後の処理はAuthContextが行う)。
 */
export const SocialAuthButtons: FC<Props> = ({ onError }) => {
  const { loginWithGoogle, loginWithApple } = useAuth();
  const [pendingProvider, setPendingProvider] = useState<SocialProvider | null>(null);

  const handleSocialLogin = async (provider: SocialProvider) => {
    setPendingProvider(provider);
    try {
      if (provider === "google") {
        await loginWithGoogle();
      } else {
        await loginWithApple();
      }
      // 成功するとここに到達する前にページ遷移が始まる
    } catch (error) {
      console.error(error);
      const message = describeAuthError(error);
      if (message) {
        onError?.(message);
      }
      setPendingProvider(null);
    }
  };

  return (
    <Stack gap={0.5}>
      <Button
        type="button"
        wide
        loading={pendingProvider === "google"}
        onClick={() => handleSocialLogin("google")}
      >
        Googleで続ける
      </Button>
      <Button
        type="button"
        wide
        loading={pendingProvider === "apple"}
        onClick={() => handleSocialLogin("apple")}
      >
        Appleで続ける
      </Button>
    </Stack>
  );
};

export default SocialAuthButtons;
