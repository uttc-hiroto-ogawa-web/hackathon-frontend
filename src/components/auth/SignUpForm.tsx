import { FC, SubmitEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Fieldset,
  FormControl,
  Input,
  RequiredLabel,
  ResponseMessage,
  Stack,
} from 'smarthr-ui';
import { useAuth } from '../../hooks/useAuth';
import { registerUserProfile } from '../../api/userApi';
import { isValidEmail } from '../../utils/validation';
import { SocialAuthButtons } from './SocialAuthButtons';

export const SignUpForm: FC = () => {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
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
      navigate('/');
    } catch (error) {
      console.error(error);
      setErrorMessage('登録に失敗しました。時間をおいて再度お試しください。');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Stack gap={1.5}>
      <form onSubmit={handleSubmit} noValidate>
        <Stack gap={1.5}>
          {errorMessage && (
            <ResponseMessage status="error">登録エラー</ResponseMessage>
          )}
          <Fieldset legend="新規登録" innerMargin={1}>
            <FormControl label="ユーザー名" id="signup-name" statusLabels={<RequiredLabel/>}>
              <Input
                id="signup-name"
                name="displayName"
                width="100%"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
            </FormControl>
            <FormControl label="メールアドレス" id="signup-email" statusLabels={<RequiredLabel/>}>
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
              label="パスワード"
              id="signup-password"
              supplementaryMessage="8文字以上で入力してください"
              statusLabels={<RequiredLabel/>}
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
            <FormControl
              label="パスワード（確認）"
              id="signup-password-confirm"
              statusLabels={<RequiredLabel/>}
            >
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
          </Fieldset>
          <Button type="submit" variant="primary" wide disabled={isSubmitting}>
            {isSubmitting ? '登録中...' : '登録する'}
          </Button>
        </Stack>
      </form>

      <p style={{ textAlign: 'center', margin: 0 }}>または</p>

      <SocialAuthButtons onError={setErrorMessage} />
    </Stack>
  );
};

export default SignUpForm;