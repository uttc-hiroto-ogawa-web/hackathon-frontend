import { FC, FormEvent, useState } from "react";
import { Button, Fieldset, ResponseMessage, Stack, Text } from "smarthr-ui";
import { describeAuthError } from "../../contexts/AuthContext";
import { useAuth } from "../../hooks/useAuth";
import { validatePasswordField } from "../../utils/validation";
import { PasswordFields } from "./PasswordFields";
import { t, tm } from "../../i18n/t";

/**
 * パスワード未設定のアカウント(Googleだけで作られたアカウントなど)向けのパスワード設定フォーム。
 * 設定すると、Googleでもメールアドレス+パスワードでも同じアカウントにログインできる。
 */
export const SetPasswordForm: FC = () => {
  const { firebaseUser, setPassword, logout } = useAuth();
  const [password, setPasswordInput] = useState("");
  const [confirm, setConfirm] = useState("");
  const [passwordError, setPasswordError] = useState<string>();
  const [confirmError, setConfirmError] = useState<string>();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const pwError = validatePasswordField(password);
    const cfError = password !== confirm ? t("パスワードが一致しません。") : undefined;
    setPasswordError(pwError ?? undefined);
    setConfirmError(cfError);
    if (pwError || cfError) return;

    setIsSubmitting(true);
    try {
      // 設定できると needsPassword が false になり、App の PasswordGate が通常の画面へ戻す
      await setPassword(password);
    } catch (error) {
      console.error(error);
      setErrorMessage(describeAuthError(error) ?? t("パスワードを設定できませんでした。"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap={1.5}>
        <Text>{t("ご利用にはパスワードの設定が必要です。設定すると、Googleでもメールアドレスとパスワードでもログインできます。")}</Text>
        {errorMessage && (
          <ResponseMessage status="error" role="alert">
            {tm(errorMessage)}
          </ResponseMessage>
        )}
        <Fieldset legend={t("パスワードの設定")} innerMargin={1}>
          <Text size="S" color="TEXT_GREY">{t("メールアドレス:")}{" "}{firebaseUser?.email ?? t("(取得できませんでした)")}
          </Text>
          <PasswordFields
            password={password}
            confirmPassword={confirm}
            passwordError={passwordError}
            confirmError={confirmError}
            onPasswordChange={setPasswordInput}
            onConfirmChange={setConfirm}
          />
        </Fieldset>
        <Button type="submit" variant="primary" wide loading={isSubmitting}>{t("パスワードを設定する")}</Button>
        <Button type="button" variant="text" wide onClick={() => void logout()}>{t("ログアウト")}</Button>
      </Stack>
    </form>
  );
};

export default SetPasswordForm;
