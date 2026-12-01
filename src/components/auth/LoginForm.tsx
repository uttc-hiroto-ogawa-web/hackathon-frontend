import { FC, FormEvent, useState } from "react";
import {
  Button,
  Fieldset,
  FormControl,
  Input,
  ResponseMessage,
  Stack,
  Text,
} from "smarthr-ui";
import { describeAuthError } from "../../contexts/AuthContext";
import { useAuth } from "../../hooks/useAuth";
import { isValidEmail } from "../../utils/validation";
import { SocialAuthButtons } from "./SocialAuthButtons";
import { t, tm } from "../../i18n/t";

export const LoginForm: FC = () => {
  const { login, authError, clearAuthError } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 画面内のエラー、またはAuthContext由来のエラー(無操作ログアウト・認証失敗など)
  const shownError = errorMessage ?? authError;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    clearAuthError();

    if (!isValidEmail(email)) {
      setErrorMessage(t("メールアドレスの形式が正しくありません。"));
      return;
    }
    if (password.length === 0) {
      setErrorMessage(t("パスワードを入力してください。"));
      return;
    }

    setIsSubmitting(true);
    try {
      // 成功すると AuthContext が状態を更新し、LoginPage 側で画面遷移する
      await login(email, password);
    } catch (error) {
      console.error(error);
      setErrorMessage(
        describeAuthError(error) ?? t("ログインに失敗しました。"),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Stack gap={1.5}>
      <form onSubmit={handleSubmit} noValidate>
        <Stack gap={1.5}>
          {shownError && (
            <ResponseMessage status="error" role="alert">
              {tm(shownError)}
            </ResponseMessage>
          )}
          <Fieldset legend={t("メールアドレスでログイン")} innerMargin={1}>
            <FormControl label={t("メールアドレス（必須）")}>
              <Input
                name="email"
                type="email"
                width="100%"
                value={email}
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
              />
            </FormControl>
            <FormControl label={t("パスワード（必須）")}>
              <Input
                name="password"
                type="password"
                width="100%"
                value={password}
                autoComplete="current-password"
                onChange={(e) => setPassword(e.target.value)}
              />
            </FormControl>
          </Fieldset>
          <Button type="submit" variant="primary" wide loading={isSubmitting}>{t("ログイン")}</Button>
        </Stack>
      </form>

      <Text className="auth-divider">{t("または")}</Text>

      <SocialAuthButtons onError={setErrorMessage} />
    </Stack>
  );
};

export default LoginForm;
