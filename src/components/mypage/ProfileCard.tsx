import { ChangeEvent, FC, FormEvent, useRef, useState } from "react";
import { Button, Cluster, FormControl, Input, ResponseMessage, Select, Stack, Text } from "smarthr-ui";
import { useAuth } from "../../hooks/useAuth";
import { deleteAvatar, updateMyProfile, uploadAvatar } from "../../api/userApi";
import { getApiErrorCode, getApiErrorField, getApiErrorMessage } from "../../api/client";
import {
  ageOptions,
  MESSAGES,
  validateAvatarFile,
  validateEditableProfile,
  type ProfileFormErrors,
} from "../../utils/validation";
import { decodeEscaped } from "../../utils/format";
import { Avatar } from "../common/Avatar";
import { t, tm } from "../../i18n/t";

/** マイページ上部: 登録済みプロフィールの表示と、プロフィール画像・ユーザー名・住所・年齢の変更 */
export const ProfileCard: FC = () => {
  const { currentUser, updateCurrentUser } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [values, setValues] = useState({ username: "", address: "", age: "" });
  const [errors, setErrors] = useState<ProfileFormErrors>({});
  const [message, setMessage] = useState<{ status: "success" | "error"; text: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  if (!currentUser) return null;

  const startEdit = () => {
    setValues({
      username: currentUser.username,
      address: currentUser.address,
      age: String(currentUser.age),
    });
    setErrors({});
    setMessage(null);
    setIsEditing(true);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    const trimmed = { username: values.username.trim(), address: values.address.trim(), age: values.age };
    const nextErrors = validateEditableProfile(trimmed);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    try {
      const updated = await updateMyProfile({
        username: trimmed.username,
        address: trimmed.address,
        age: Number(trimmed.age),
      });
      updateCurrentUser(updated);
      setIsEditing(false);
      setMessage({ status: "success", text: t("プロフィールを更新しました。") });
    } catch (error) {
      console.error(error);
      const field = getApiErrorField(error);
      if (getApiErrorCode(error) === "VALIDATION_ERROR" && field) {
        setErrors({ [field]: getApiErrorMessage(error, t("入力内容を確認してください。")) });
      }
      setMessage({ status: "error", text: getApiErrorMessage(error, t("プロフィールを更新できませんでした。")) });
    } finally {
      setIsSaving(false);
    }
  };

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // 同じファイルをもう一度選んでも change が発火するように
    if (!file) return;
    const problem = validateAvatarFile(file);
    if (problem) {
      setMessage({ status: "error", text: problem });
      return;
    }
    setIsUploading(true);
    setMessage(null);
    try {
      updateCurrentUser(await uploadAvatar(file));
      setMessage({ status: "success", text: t("プロフィール画像を更新しました。") });
    } catch (error) {
      console.error(error);
      setMessage({ status: "error", text: getApiErrorMessage(error, t("プロフィール画像を更新できませんでした。")) });
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setIsUploading(true);
    setMessage(null);
    try {
      updateCurrentUser(await deleteAvatar());
      setMessage({ status: "success", text: t("プロフィール画像を削除しました。") });
    } catch (error) {
      console.error(error);
      setMessage({ status: "error", text: getApiErrorMessage(error, t("プロフィール画像を削除できませんでした。")) });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section className="profile-card" aria-label={t("プロフィール")}>
      <Stack gap={1}>
        <div className="profile-card__head">
          <Avatar url={currentUser.avatar_url} name={currentUser.username} size={72} />
          <Stack gap={0.5}>
            <Text weight="bold">{decodeEscaped(currentUser.username)}</Text>
            <Cluster gap={0.5}>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                hidden
                onChange={handleFile}
              />
              <Button size="S" loading={isUploading} onClick={() => fileRef.current?.click()}>
                {currentUser.avatar_url ? t("画像を変更") : t("画像を登録")}
              </Button>
              {currentUser.avatar_url && (
                <Button size="S" variant="secondary" disabled={isUploading} onClick={() => void handleRemoveAvatar()}>{t("画像を削除")}</Button>
              )}
            </Cluster>
          </Stack>
        </div>

        {message && (
          <ResponseMessage status={message.status} role={message.status === "error" ? "alert" : "status"}>
            {message.text}
          </ResponseMessage>
        )}

        {isEditing ? (
          <form onSubmit={handleSave} noValidate>
            <Stack gap={1}>
              <FormControl label={t("ユーザー名")} helpMessage={tm(MESSAGES.username)} errorMessages={tm(errors.username)}>
                <Input
                  name="username"
                  width="100%"
                  value={values.username}
                  maxLength={10}
                  error={Boolean(errors.username)}
                  onChange={(e) => setValues((prev) => ({ ...prev, username: e.target.value }))}
                />
              </FormControl>
              <FormControl label={t("年齢")} errorMessages={tm(errors.age)}>
                <Select
                  name="age"
                  options={ageOptions()}
                  value={values.age}
                  error={Boolean(errors.age)}
                  onChangeValue={(value) => setValues((prev) => ({ ...prev, age: value }))}
                />
              </FormControl>
              <FormControl label={t("住所")} helpMessage={tm(MESSAGES.address)} errorMessages={tm(errors.address)}>
                <Input
                  name="address"
                  width="100%"
                  value={values.address}
                  maxLength={50}
                  autoComplete="street-address"
                  error={Boolean(errors.address)}
                  onChange={(e) => setValues((prev) => ({ ...prev, address: e.target.value }))}
                />
              </FormControl>
              <Cluster gap={0.5}>
                <Button type="submit" variant="primary" loading={isSaving}>{t("保存する")}</Button>
                <Button type="button" variant="secondary" disabled={isSaving} onClick={() => setIsEditing(false)}>{t("キャンセル")}</Button>
              </Cluster>
            </Stack>
          </form>
        ) : (
          <>
            <dl className="profile-card__list">
              <dt>{t("ユーザー名")}</dt>
              <dd>{decodeEscaped(currentUser.username)}</dd>
              <dt>{t("名前")}</dt>
              <dd>{decodeEscaped(currentUser.name)}</dd>
              <dt>{t("フリガナ")}</dt>
              <dd>{decodeEscaped(currentUser.furigana)}</dd>
              <dt>{t("年齢")}</dt>
              <dd>{t("{p0}歳", currentUser.age)}</dd>
              <dt>{t("住所")}</dt>
              <dd>{decodeEscaped(currentUser.address)}</dd>
              <dt>{t("メールアドレス")}</dt>
              <dd>{currentUser.email}</dd>
            </dl>
            <div>
              <Button size="S" onClick={startEdit}>{t("ユーザー名・住所・年齢を変更")}</Button>
            </div>
          </>
        )}
      </Stack>
    </section>
  );
};

export default ProfileCard;
