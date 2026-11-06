import { FC, FormEvent, useState } from "react";
import { Button, FormControl, Input, ResponseMessage, Stack, Text } from "smarthr-ui";
import { describeAuthError } from "../../contexts/AuthContext";
import { useAuth } from "../../hooks/useAuth";

/**
 * Googleでログインしようとしたが、同じメールアドレスのメール/パスワードのアカウントが既にある場合の連携フォーム。
 * パスワードで本人確認ができたら、そのアカウントにGoogleを連携する(以後はGoogleでも同じアカウントにログインできる)。
 * 本人確認なしに連携すると、他人のメールアドレスを使ったアカウント乗っ取りに悪用されるため、必ずパスワードを確認する。
 */
export const LinkAccountForm: FC = () => {
  const { pendingLink, completeLinkWithPassword, cancelPendingLink } = useAuth();
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!pendingLink) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    if (password.length === 0) {
      setErrorMessage("パスワードを入力してください。");
      return;
    }
    setIsSubmitting(true);
    try {
      await completeLinkWithPassword(password);
    } catch (error) {
      console.error(error);
      setErrorMessage(describeAuthError(error) ?? "連携に失敗しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap={1}>
        <ResponseMessage status="info">
          {pendingLink.email} は、既にメールアドレスとパスワードで登録されています。
          パスワードを入力すると、このアカウントにGoogleを連携します。
        </ResponseMessage>
        {errorMessage && (
          <ResponseMessage status="error" role="alert">
            {errorMessage}
          </ResponseMessage>
        )}
        <FormControl label="パスワード（必須）">
          <Input
            name="linkPassword"
            type="password"
            width="100%"
            value={password}
            autoComplete="current-password"
            onChange={(e) => setPassword(e.target.value)}
          />
        </FormControl>
        <Button type="submit" variant="primary" wide loading={isSubmitting}>
          連携してログイン
        </Button>
        <Button type="button" variant="text" wide onClick={cancelPendingLink}>
          連携しない
        </Button>
        <Text size="S" color="TEXT_GREY">
          連携しない場合は、メールアドレスとパスワードでログインしてください。
        </Text>
      </Stack>
    </form>
  );
};

export default LinkAccountForm;
