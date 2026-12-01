import { FC, useState } from "react";
import { Button, ResponseMessage, Stack, Text } from "smarthr-ui";
import { useAuth } from "../../hooks/useAuth";
import { getApiErrorMessage } from "../../api/client";
import { t, tm } from "../../i18n/t";

/**
 * 退会済みのアカウントで新規登録しようとしたときの確認。
 * 二重登録はできず、「復旧する」か「やめる(ログアウト)」を選ぶ。
 */
export const RestoreAccountPrompt: FC = () => {
  const { firebaseUser, restoreAccount, cancelRestore } = useAuth();
  const [isRestoring, setIsRestoring] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRestore = async () => {
    setIsRestoring(true);
    setErrorMessage(null);
    try {
      await restoreAccount();
      // 復旧完了。SignUpPage が currentUser を検知してトップへ遷移する
    } catch (error) {
      console.error(error);
      setErrorMessage(getApiErrorMessage(error, t("アカウントを復旧できませんでした。時間をおいて再度お試しください。")));
      setIsRestoring(false);
    }
  };

  return (
    <Stack gap={1.5}>
      <ResponseMessage status="info" role="status">{t("以前使用していたアカウントがあります。")}</ResponseMessage>
      <Text>
        {firebaseUser?.email ? t("{p0} のアカウントは退会済みです。", firebaseUser.email) : t("このアカウントは退会済みです。")}{t("復旧すると、以前のプロフィール・購入履歴・メッセージ履歴をそのまま使えます。 (新しいアカウントを別に作ることはできません)")}</Text>
      {errorMessage && (
        <ResponseMessage status="error" role="alert">
          {tm(errorMessage)}
        </ResponseMessage>
      )}
      <Button variant="primary" wide loading={isRestoring} onClick={() => void handleRestore()}>{t("アカウントを復旧する")}</Button>
      <Button variant="text" wide disabled={isRestoring} onClick={() => void cancelRestore()}>{t("復旧しない(ログアウト)")}</Button>
    </Stack>
  );
};

export default RestoreAccountPrompt;
