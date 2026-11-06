import { FC } from "react";
import { FormControl, Input } from "smarthr-ui";
import { MESSAGES } from "../../utils/validation";

type Props = {
  password: string;
  confirmPassword: string;
  passwordError?: string;
  confirmError?: string;
  onPasswordChange: (value: string) => void;
  onConfirmChange: (value: string) => void;
};

/** パスワード+確認入力(Google登録時のパスワード設定、パスワード設定画面で共通) */
export const PasswordFields: FC<Props> = ({
  password,
  confirmPassword,
  passwordError,
  confirmError,
  onPasswordChange,
  onConfirmChange,
}) => (
  <>
    <FormControl
      label="パスワード（必須）"
      helpMessage={MESSAGES.password}
      errorMessages={passwordError}
    >
      <Input
        name="newPassword"
        type="password"
        width="100%"
        value={password}
        autoComplete="new-password"
        error={Boolean(passwordError)}
        onChange={(e) => onPasswordChange(e.target.value)}
      />
    </FormControl>
    <FormControl label="パスワード（確認）（必須）" errorMessages={confirmError}>
      <Input
        name="confirmNewPassword"
        type="password"
        width="100%"
        value={confirmPassword}
        autoComplete="new-password"
        error={Boolean(confirmError)}
        onChange={(e) => onConfirmChange(e.target.value)}
      />
    </FormControl>
  </>
);

export default PasswordFields;
