import { FC, SubmitEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Fieldset,
  FormControl,
  Input,
  ResponseMessage,
  RequiredLabel,
  Stack,
} from "smarthr-ui";
import { useAuth } from "../../hooks/useAuth";
import { isValidEmail } from "../../utils/validation";
import { SocialAuthButtons } from "./SocialAuthButtons";

export const LoginForm: FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!isValidEmail(email)) {
      setErrorMessage("メールアドレスの形式が正しくありません。");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("パスワードは8文字以上で入力してください。");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate("/mypage");
      console.log("currentUser:",login)
    } catch (error) {
      console.error(error);
      setErrorMessage(
        "ログインに失敗しました。メールアドレスまたはパスワードをご確認ください。",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Stack gap={1.5}>
      <form onSubmit={handleSubmit} noValidate>
        <Stack gap={1.5}>
          {errorMessage && (
            <ResponseMessage status="error">ログインエラー</ResponseMessage>
          )}
          <Fieldset legend="ログイン" innerMargin={1}>
            <FormControl
              label="メールアドレス"
              id="login-email"
              statusLabels={<RequiredLabel />}
            >
              <Input
                id="login-email"
                name="email"
                type="email"
                width="100%"
                value={email}
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </FormControl>
            <FormControl
              label="パスワード"
              id="login-password"
              statusLabels={<RequiredLabel />}
            >
              <Input
                id="login-password"
                name="password"
                type="password"
                width="100%"
                value={password}
                autoComplete="current-password"
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </FormControl>
          </Fieldset>
          <Button type="submit" variant="primary" wide disabled={isSubmitting}>
            {isSubmitting ? "ログイン中..." : "ログイン"}
          </Button>
        </Stack>
      </form>

      <p style={{ textAlign: "center", margin: 0 }}>または</p>

      <SocialAuthButtons onError={setErrorMessage} />
    </Stack>
  );
};

export default LoginForm;
