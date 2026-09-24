import { FC, FormEvent, useState } from 'react';
import {
  Button,
  FieldSet,
  FormControl,
  Input,
  Notification,
  Stack,
} from 'smarthr-ui';
import { useAuth } from '../../hooks/useAuth';
import { registerUserProfile } from '../../api/userApi';
import { isValidEmail } from '../../utils/validation';

type SignUpFormProps = {
  onSuccess?: () => void;
};

export const SignUpForm: FC<SignUpFormProps> = ({ onSuccess }) => {
  const { signUp } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (displayName.trim().length === 0) {
      setErrorMessage('ユーザー名を入力してください。');
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMessage('メールアドレスの形式が正しくありません。');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('パスワードは8文字以上で入力してください。');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('パスワードが一致しません。');
      return;
    }

    setIsSubmitting(true);
    try {
      await signUp(email, password);
      await registerUserProfile({ displayName, email });
      onSuccess?.();
    } catch (error) {
      console.error(error);
      setErrorMessage('登録に失敗しました。時間をおいて再度お試しください。');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap={1.5}>
        {errorMessage && (
          <Notification type="error" title="登録エラー" message={errorMessage} />
        )}
        <FieldSet title="新規登録" innerMargin={1}>
          <FormControl title="ユーザー名" htmlFor="signup-name" required>
            <Input
              id="signup-name"
              name="displayName"
              width="100%"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
            />
          </FormControl>
          <FormControl title="メールアドレス" htmlFor="signup-email" required>
            <Input
              id="signup-email"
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
            title="パスワード"
            htmlFor="signup-password"
            supplementaryMessage="8文字以上で入力してください"
            required
          >
            <Input
              id="signup-password"
              name="password"
              type="password"
              width="100%"
              value={password}
              autoComplete="new-password"
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </FormControl>
          <FormControl title="パスワード（確認）" htmlFor="signup-password-confirm" required>
            <Input
              id="signup-password-confirm"
              name="confirmPassword"
              type="password"
              width="100%"
              value={confirmPassword}
              autoComplete="new-password"
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </FormControl>
        </FieldSet>
        <Button type="submit" variant="primary" wide disabled={isSubmitting}>
          {isSubmitting ? '登録中...' : '登録する'}
        </Button>
      </Stack>
    </form>
  );
};

export default SignUpForm;
