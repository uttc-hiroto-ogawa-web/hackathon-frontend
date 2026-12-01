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
  getApiErrorCode,
  getApiErrorField,
  getApiErrorMessage,
} from "../../api/client";
import {
  emptyProfileValues,
  isValidName,
  validatePasswordField,
  validateProfile,
  type ProfileFormErrors,
  type ProfileFormValues,
} from "../../utils/validation";
import { PasswordFields } from "./PasswordFields";
import { AvatarPicker } from "./AvatarPicker";
import { ProfileFields } from "./ProfileFields";
import { t, tm } from "../../i18n/t";

/**
 * Googleで初めてサインインした(アプリDBに未登録の)ユーザー向けの新規登録フォーム。
 * メールアドレスはログイン元アカウントのものが使われる。
 * Googleでの登録でも、パスワードの設定を必須にする(設定後は、Googleでもメール+パスワードでもログインできる)。
 */
export const ProfileRegistrationForm: FC = () => {
  const { firebaseUser, needsPassword, setPassword, registerProfile, logout } = useAuth();
  const [password, setPasswordInput] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState<{ password?: string; confirm?: string }>({});
  const [profile, setProfile] = useState<ProfileFormValues>(() => ({
    ...emptyProfileValues,
    // ログイン元の表示名が入力規則を満たす場合だけ初期値にする
    name: isValidName(firebaseUser?.displayName ?? "")
      ? (firebaseUser?.displayName ?? "")
      : "",
  }));
  const [errors, setErrors] = useState<ProfileFormErrors>({});
  const [avatar, setAvatar] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field: keyof ProfileFormValues, value: string) =>
    setProfile((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const nextErrors = validateProfile(profile);
    setErrors(nextErrors);

    // パスワード未設定のときだけ入力・検証する(設定済みなら、入力欄は表示されない)
    const nextPasswordErrors: { password?: string; confirm?: string } = {};
    if (needsPassword) {
      const pwError = validatePasswordField(password);
      if (pwError) nextPasswordErrors.password = pwError;
      if (password !== confirmPassword) nextPasswordErrors.confirm = t("パスワードが一致しません。");
    }
    setPasswordErrors(nextPasswordErrors);
    if (Object.keys(nextErrors).length > 0 || Object.keys(nextPasswordErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      if (needsPassword) {
        try {
          await setPassword(password);
        } catch (error) {
          console.error(error);
          setErrorMessage(describeAuthError(error) ?? t("パスワードを設定できませんでした。"));
          return;
        }
      }
      await registerProfile({
        username: profile.username.trim(),
        name: profile.name.trim(),
        furigana: profile.furigana.trim(),
        age: Number(profile.age),
        address: profile.address.trim(),
      }, avatar);
      // 登録完了。SignUpPage が currentUser を検知してトップへ遷移する
    } catch (error) {
      console.error(error);
      const field = getApiErrorField(error);
      if (getApiErrorCode(error) === "VALIDATION_ERROR" && field) {
        setErrors({ [field]: getApiErrorMessage(error, t("入力内容を確認してください。")) });
      }
      setErrorMessage(
        getApiErrorMessage(error, t("登録に失敗しました。時間をおいて再度お試しください。")),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap={1.5}>
        <Text>{t("はじめてのログインです。ご利用にはプロフィールの登録が必要です。")}</Text>
        {errorMessage && (
          <ResponseMessage status="error" role="alert">
            {tm(errorMessage)}
          </ResponseMessage>
        )}
        <Fieldset legend={t("プロフィール登録")} innerMargin={1}>
          <FormControl label={t("メールアドレス(ログイン元アカウント)")}>
            <Input
              name="email"
              width="100%"
              value={firebaseUser?.email ?? t("(取得できませんでした)")}
              readOnly
            />
          </FormControl>
          <ProfileFields values={profile} errors={errors} onChange={handleChange} />
          <AvatarPicker file={avatar} onChange={setAvatar} />
        </Fieldset>
        {needsPassword && (
          <Fieldset legend={t("パスワードの設定")} innerMargin={1}>
            <Text size="S" color="TEXT_GREY">{t("設定すると、Googleでもメールアドレスとパスワードでもログインできます。")}</Text>
            <PasswordFields
              password={password}
              confirmPassword={confirmPassword}
              passwordError={passwordErrors.password}
              confirmError={passwordErrors.confirm}
              onPasswordChange={setPasswordInput}
              onConfirmChange={setConfirmPassword}
            />
          </Fieldset>
        )}
        <Button type="submit" variant="primary" wide loading={isSubmitting}>{t("登録する")}</Button>
        <Button type="button" variant="text" wide onClick={() => void logout()}>{t("別のアカウントでやり直す(ログアウト)")}</Button>
      </Stack>
    </form>
  );
};

export default ProfileRegistrationForm;
