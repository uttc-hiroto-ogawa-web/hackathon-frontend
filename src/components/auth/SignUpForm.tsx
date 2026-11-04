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
import {
  checkEmailAvailable,
} from "../../api/userApi";
import {
  getApiErrorCode,
  getApiErrorField,
  getApiErrorMessage,
} from "../../api/client";
import {
  emptyProfileValues,
  validateEmailField,
  validatePasswordField,
  validateProfile,
  MESSAGES,
  type ProfileFormErrors,
  type ProfileFormValues,
} from "../../utils/validation";
import { ProfileFields } from "./ProfileFields";
import { SocialAuthButtons } from "./SocialAuthButtons";

/** メールアドレス+パスワードでの新規登録(Google/Appleは SocialAuthButtons → ProfileRegistrationForm) */
export const SignUpForm: FC = () => {
  const { signUpWithEmail, registerProfile, refreshProfile } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profile, setProfile] = useState<ProfileFormValues>(emptyProfileValues);
  const [errors, setErrors] = useState<
    ProfileFormErrors & { email?: string; password?: string; confirm?: string }
  >({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleProfileChange = (field: keyof ProfileFormValues, value: string) =>
    setProfile((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const nextErrors: typeof errors = { ...validateProfile(profile) };
    const emailError = validateEmailField(email);
    if (emailError) nextErrors.email = emailError;
    const passwordError = validatePasswordField(password);
    if (passwordError) nextErrors.password = passwordError;
    if (password !== confirmPassword) nextErrors.confirm = "パスワードが一致しません。";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      // 1) 既にDBにあるメールアドレスではないか確認
      if (!(await checkEmailAvailable(email))) {
        setErrors({ email: "このメールアドレスは既に登録されています。" });
        return;
      }

      // 2) Firebaseアカウント作成 → 3) アプリDBへプロフィール登録
      try {
        await signUpWithEmail(email, password);
      } catch (error) {
        console.error(error);
        setErrorMessage(describeAuthError(error) ?? "登録に失敗しました。");
        return;
      }

      try {
        await registerProfile({
          username: profile.username.trim(),
          name: profile.name.trim(),
          furigana: profile.furigana.trim(),
          age: Number(profile.age),
          address: profile.address.trim(),
        });
        // 登録完了。SignUpPage が currentUser を検知してトップへ遷移する
      } catch (error) {
        console.error(error);
        const field = getApiErrorField(error);
        if (getApiErrorCode(error) === "VALIDATION_ERROR" && field) {
          setErrors({ [field]: getApiErrorMessage(error, "入力内容を確認してください。") });
        }
        setErrorMessage(
          getApiErrorMessage(
            error,
            "プロフィールの登録に失敗しました。もう一度お試しください。",
          ),
        );
        // Firebaseアカウントは作成済み。プロフィール入力だけをやり直せる画面へ切り替える。
        await refreshProfile();
      }
    } catch (error) {
      console.error(error);
      setErrorMessage(
        getApiErrorMessage(error, "登録に失敗しました。時間をおいて再度お試しください。"),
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
            <ResponseMessage status="error" role="alert">
              {errorMessage}
            </ResponseMessage>
          )}
          <Fieldset legend="アカウント情報" innerMargin={1}>
            <FormControl
              label="メールアドレス（必須）"
              helpMessage={MESSAGES.email}
              errorMessages={errors.email}
            >
              <Input
                name="email"
                type="email"
                width="100%"
                value={email}
                autoComplete="email"
                error={Boolean(errors.email)}
                onChange={(e) => setEmail(e.target.value)}
              />
            </FormControl>
            <FormControl
              label="パスワード（必須）"
              helpMessage={MESSAGES.password}
              errorMessages={errors.password}
            >
              <Input
                name="password"
                type="password"
                width="100%"
                value={password}
                autoComplete="new-password"
                error={Boolean(errors.password)}
                onChange={(e) => setPassword(e.target.value)}
              />
            </FormControl>
            <FormControl label="パスワード（確認）（必須）" errorMessages={errors.confirm}>
              <Input
                name="confirmPassword"
                type="password"
                width="100%"
                value={confirmPassword}
                autoComplete="new-password"
                error={Boolean(errors.confirm)}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </FormControl>
          </Fieldset>
          <Fieldset legend="プロフィール" innerMargin={1}>
            <ProfileFields values={profile} errors={errors} onChange={handleProfileChange} />
          </Fieldset>
          <Button type="submit" variant="primary" wide loading={isSubmitting}>
            登録する
          </Button>
        </Stack>
      </form>

      <Text className="auth-divider">または(登録後にプロフィールを入力します)</Text>

      <SocialAuthButtons onError={setErrorMessage} />
    </Stack>
  );
};

export default SignUpForm;
