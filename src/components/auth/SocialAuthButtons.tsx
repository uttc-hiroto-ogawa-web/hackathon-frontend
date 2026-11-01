import { FC, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Stack } from "smarthr-ui";
import { useAuth } from "../../hooks/useAuth";

type SocialProvider = "google" | "apple";

type Props = {
  // 呼び出し元のエラーメッセージ表示欄にエラーを渡すためのコールバック
  onError?: (message: string) => void;
};

export const SocialAuthButtons: FC<Props> = ({ onError }) => {
  const navigate = useNavigate();
  const { loginWithGoogle, loginWithApple } = useAuth();
  const [pendingProvider, setPendingProvider] = useState<SocialProvider | null>(
    null,
  );

  const handleSocialLogin = async (provider: SocialProvider) => {
    setPendingProvider(provider);
    console.log("setPendingProvider(~/src/components/auth/SocialButtons.tsx)");
    try {
      if (provider === "google") {
        await loginWithGoogle();
      } else {
        await loginWithApple();
      }
      navigate("/");
    } catch (error) {
      console.error(error);
      const code = (error as { code?: string })?.code;
      // ユーザーが自分でポップアップを閉じた場合はエラー表示しない
      if (
        code !== "auth/popup-closed-by-user" &&
        code !== "auth/cancelled-popup-request"
      ) {
        onError?.(
          "外部サービスでの認証に失敗しました。時間をおいて再度お試しください。",
        );
      }
    } finally {
      setPendingProvider(null);
    }
  };

  return (
    <Stack gap={0.5}>
      <Button
        type="button"
        wide
        onClick={() => handleSocialLogin("google")}
        disabled={pendingProvider !== null}
      >
        {pendingProvider === "google" ? "接続中..." : "Googleで続ける"}
      </Button>
      <Button
        type="button"
        wide
        onClick={() => handleSocialLogin("apple")}
        disabled={pendingProvider !== null}
      >
        {pendingProvider === "apple" ? "接続中..." : "Appleで続ける"}
      </Button>
    </Stack>
  );
};

export default SocialAuthButtons;
