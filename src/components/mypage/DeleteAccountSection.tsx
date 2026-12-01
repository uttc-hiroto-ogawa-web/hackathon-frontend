import { FC, useState } from "react";
import { Button, ResponseMessage, Stack, Text } from "smarthr-ui";
import { useAuth } from "../../hooks/useAuth";
import { getApiErrorMessage } from "../../api/client";
import { t, tm } from "../../i18n/t";

type Props = {
  /** 出品中(未売却)の商品があるか。あるうちは退会できない */
  hasActiveListings: boolean;
};

/** マイページ下部: 退会(アカウント削除)。退会はマイページからのみ行える */
export const DeleteAccountSection: FC<Props> = ({ hasActiveListings }) => {
  const { deleteAccount } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      t("退会します。退会するとこのアカウントでログインできなくなります。\n") +
        t("メッセージ履歴・購入履歴・取引の記録は相手側にも残り、変更されません。\n") +
        t("同じアカウントで再度利用する場合は、新規登録の画面から復旧できます。\n\nよろしいですか?"),
    );
    if (!confirmed) return;
    setIsDeleting(true);
    setErrorMessage(null);
    try {
      await deleteAccount();
      // 成功するとログアウトされ、ログイン画面へ移動する
    } catch (error) {
      console.error(error);
      setErrorMessage(getApiErrorMessage(error, t("退会できませんでした。時間をおいて再度お試しください。")));
      setIsDeleting(false);
    }
  };

  return (
    <section className="profile-card" aria-label={t("退会")}>
      <Stack gap={0.75}>
        <Text weight="bold">{t("退会(アカウントの削除)")}</Text>
        <Text size="S" color="TEXT_GREY">{t("退会すると、このアカウントではログインできなくなります。トークの履歴、購入履歴、取引の記録、 商品のいいね数は変わりません。")}</Text>
        {hasActiveListings && (
          <ResponseMessage status="warning" role="status">{t("出品中の商品があるため退会できません。「出品した商品」から出品を取り消してください。")}</ResponseMessage>
        )}
        {errorMessage && (
          <ResponseMessage status="error" role="alert">
            {tm(errorMessage)}
          </ResponseMessage>
        )}
        <div>
          <Button size="S" variant="secondary" loading={isDeleting} disabled={hasActiveListings} onClick={() => void handleDelete()}>{t("退会する")}</Button>
        </div>
      </Stack>
    </section>
  );
};

export default DeleteAccountSection;
